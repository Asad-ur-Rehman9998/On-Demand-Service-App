from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Booking, Feedback
from services.models import ServiceProvider
from .serializers import BookingSerializer, FeedbackSerializer, ProviderBookingSerializer
from Booking.utils import evaluate_provider_ban
from rest_framework.exceptions import ValidationError
from au.authentication import FirebaseAuthentication
from admin_panel.utils import log_activity


class CreateBookingView(generics.CreateAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]
    authentication_classes = [FirebaseAuthentication]

    def create(self, request, *args, **kwargs):
        try:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)
            headers = self.get_success_headers(serializer.data)
            return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
        except ValidationError as e:
            return Response(e.detail, status=status.HTTP_400_BAD_REQUEST)
        except Exception:
            return Response({'detail': 'Internal Server Error'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def perform_create(self, serializer):
        booking = serializer.save(user=self.request.user)
        log_activity(
            self.request,
            'BOOKING_CREATE',
            f'Booking created for {booking.service.name}',
            user=self.request.user,
            metadata={'booking_id': booking.id, 'service_id': booking.service_id},
        )


class UserBookingsListView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]
    authentication_classes = [FirebaseAuthentication]

    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user).order_by('-created_at')


class SubmitFeedbackView(APIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [FirebaseAuthentication]

    def post(self, request, booking_id):
        try:
            booking = Booking.objects.get(id=booking_id, user=request.user)
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found.'}, status=404)

        if booking.status != 'booked':
            return Response({'error': 'Booking already completed or cancelled.'}, status=400)

        if Feedback.objects.filter(booking=booking).exists():
            return Response({'error': 'Feedback already submitted.'}, status=400)

        rating = request.data.get('rating')
        try:
            rating = int(rating)
        except (TypeError, ValueError):
            return Response({'rating': 'Invalid or missing.'}, status=400)

        comment = request.data.get('comment', '')

        if not (1 <= rating <= 5):
            return Response({'rating': 'Must be between 1 and 5.'}, status=400)

        Feedback.objects.create(booking=booking, rating=rating, comment=comment)
        booking.status = 'completed'
        booking.save()

        log_activity(
            request,
            'REVIEW_SUBMIT',
            f'Review submitted for booking #{booking.id} (rating: {rating})',
            user=request.user,
            metadata={'booking_id': booking.id, 'rating': rating},
        )

        provider = getattr(booking.service, 'provider', None)
        if provider:
            try:
                evaluate_provider_ban(provider)
            except Exception:
                pass

        return Response({'message': 'Feedback submitted successfully.'}, status=201)


class CancelBookingView(APIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [FirebaseAuthentication]

    def post(self, request, booking_id):
        try:
            booking = Booking.objects.get(id=booking_id, user=request.user)
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found.'}, status=404)

        reason = request.data.get('reason', '')
        booking.status = 'cancelled'
        booking.cancellation_reason = reason
        booking.save(update_fields=['status', 'cancellation_reason'])

        log_activity(
            request,
            'BOOKING_CANCEL',
            f'Booking #{booking.id} cancelled',
            user=request.user,
            metadata={'booking_id': booking.id, 'reason': reason},
        )

        return Response({'message': 'Booking cancelled successfully.'}, status=200)


class ProviderBookingsListView(generics.ListAPIView):
    serializer_class = ProviderBookingSerializer
    permission_classes = [IsAuthenticated]
    authentication_classes = [FirebaseAuthentication]

    def get_queryset(self):
        try:
            provider = self.request.user.serviceprovider
        except ServiceProvider.DoesNotExist:
            return Booking.objects.none()

        return Booking.objects.filter(service__provider=provider).order_by('-created_at')
