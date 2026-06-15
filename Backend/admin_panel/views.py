from decimal import Decimal

from django.contrib.auth import authenticate, get_user_model
from django.db.models import Count, Q, Sum
from firebase_admin import auth as firebase_auth
from rest_framework import generics, permissions, status
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from Booking.models import Booking, Feedback
from services.models import Service, ServiceProvider

from .models import ActivityLog, ContactMessage
from .pagination import AdminPagination
from .permissions import IsAdminUser
from .serializers import (
    ActivityLogSerializer,
    AdminBookingSerializer,
    AdminFirebaseLoginSerializer,
    AdminLoginSerializer,
    AdminServiceSerializer,
    AdminUserSerializer,
    ContactMessageCreateSerializer,
    ContactMessageSerializer,
)
from .utils import log_activity

User = get_user_model()


def issue_jwt_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': AdminUserSerializer(user).data,
    }


class AdminLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        password = serializer.validated_data['password']

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

        if user.role != 'admin':
            return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)

        auth_user = authenticate(request, username=user.username, password=password)
        if not auth_user:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

        log_activity(request, 'USER_LOGIN', f'Admin logged in via JWT: {user.email}', user=user)
        return Response(issue_jwt_for_user(auth_user))


class AdminFirebaseLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = AdminFirebaseLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        token = serializer.validated_data['firebase_token']

        try:
            decoded = firebase_auth.verify_id_token(token)
            user = User.objects.get(firebase_uid=decoded['uid'])
        except Exception:
            return Response({'error': 'Invalid token'}, status=status.HTTP_401_UNAUTHORIZED)

        if user.role != 'admin':
            return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)

        log_activity(request, 'USER_LOGIN', f'Admin logged in via Firebase: {user.email}', user=user)
        return Response(issue_jwt_for_user(user))


class AdminMeView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response(AdminUserSerializer(request.user).data)


class DashboardStatsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        total_users = User.objects.count()
        total_providers = ServiceProvider.objects.count()
        total_services = Service.objects.count()
        total_bookings = Booking.objects.count()

        completed = Booking.objects.filter(status='completed').select_related('service')
        revenue = completed.aggregate(total=Sum('service__price'))['total'] or Decimal('0')

        recent_activities = ActivityLogSerializer(
            ActivityLog.objects.select_related('user')[:10],
            many=True,
        ).data

        return Response({
            'total_users': total_users,
            'total_providers': total_providers,
            'total_services': total_services,
            'total_bookings': total_bookings,
            'revenue': str(revenue),
            'recent_activities': recent_activities,
            'unread_messages': ContactMessage.objects.filter(is_read=False).count(),
        })


class AdminUserListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminUserSerializer
    pagination_class = AdminPagination
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['username', 'email', 'role']
    ordering_fields = ['date_joined', 'email', 'role', 'last_login']
    ordering = ['-date_joined']
    queryset = User.objects.all()


class AdminUserDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminUserSerializer
    queryset = User.objects.all()

    def perform_update(self, serializer):
        user = serializer.save()
        log_activity(
            self.request,
            'ADMIN_ACTION',
            f'Updated user {user.email} (role={user.role}, active={user.is_active})',
            user=self.request.user,
            metadata={'target_user_id': user.id},
        )


class AdminServiceListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminServiceSerializer
    pagination_class = AdminPagination
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['name', 'category', 'description', 'provider__full_name']
    ordering_fields = ['name', 'price', 'category']
    ordering = ['-id']
    queryset = Service.objects.select_related('provider')


class AdminServiceDetailView(generics.RetrieveDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminServiceSerializer
    queryset = Service.objects.select_related('provider')

    def perform_destroy(self, instance):
        name = instance.name
        service_id = instance.id
        instance.delete()
        log_activity(
            self.request,
            'ADMIN_ACTION',
            f'Admin deleted service: {name}',
            user=self.request.user,
            metadata={'service_id': service_id},
        )


class AdminBookingListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminBookingSerializer
    pagination_class = AdminPagination
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['name', 'contact', 'location', 'service__name', 'user__email', 'status']
    ordering_fields = ['created_at', 'date', 'status']
    ordering = ['-created_at']

    def get_queryset(self):
        qs = Booking.objects.select_related('service', 'service__provider', 'user').all()
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class AdminBookingDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminBookingSerializer
    queryset = Booking.objects.select_related('service', 'service__provider', 'user')

    def perform_update(self, serializer):
        booking = serializer.save()
        log_activity(
            self.request,
            'ADMIN_ACTION',
            f'Admin updated booking #{booking.id} status to {booking.status}',
            user=self.request.user,
            metadata={'booking_id': booking.id},
        )


class ContactMessageCreateView(generics.CreateAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = ContactMessageCreateSerializer

    def perform_create(self, serializer):
        message = serializer.save()
        log_activity(
            self.request,
            'CONTACT_MESSAGE',
            f'New contact message from {message.email}: {message.subject}',
            metadata={'message_id': message.id},
        )


class AdminContactMessageListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = ContactMessageSerializer
    pagination_class = AdminPagination
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['name', 'email', 'subject', 'message']
    ordering_fields = ['created_at', 'is_read']
    ordering = ['-created_at']
    queryset = ContactMessage.objects.all()


class AdminContactMessageDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = ContactMessageSerializer
    queryset = ContactMessage.objects.all()

    def perform_update(self, serializer):
        message = serializer.save()
        log_activity(
            self.request,
            'ADMIN_ACTION',
            f'Admin updated contact message #{message.id}',
            user=self.request.user,
            metadata={'message_id': message.id},
        )


class AdminActivityLogListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = ActivityLogSerializer
    pagination_class = AdminPagination
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['action', 'description', 'user__email']
    ordering_fields = ['created_at', 'action']
    ordering = ['-created_at']

    def get_queryset(self):
        qs = ActivityLog.objects.select_related('user').all()
        action = self.request.query_params.get('action')
        if action:
            qs = qs.filter(action=action)
        return qs


class LogoutActivityView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        log_activity(request, 'USER_LOGOUT', f'User logged out: {request.user.email}', user=request.user)
        return Response({'message': 'Logout recorded'})


class PasswordChangeActivityView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        log_activity(request, 'PASSWORD_CHANGE', f'Password changed for {request.user.email}', user=request.user)
        return Response({'message': 'Password change recorded'})
