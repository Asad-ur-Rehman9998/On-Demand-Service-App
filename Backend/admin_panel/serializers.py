from django.contrib.auth import get_user_model
from rest_framework import serializers
from services.models import Service, ServiceProvider
from Booking.models import Booking, Feedback
from .models import ActivityLog, ContactMessage

User = get_user_model()


class AdminLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class AdminFirebaseLoginSerializer(serializers.Serializer):
    firebase_token = serializers.CharField()


class AdminUserSerializer(serializers.ModelSerializer):
    is_provider = serializers.SerializerMethodField()
    provider_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'role', 'is_active', 'date_joined',
            'last_login', 'is_provider', 'provider_name',
        ]
        read_only_fields = ['id', 'username', 'date_joined', 'last_login']

    def get_is_provider(self, obj):
        return ServiceProvider.objects.filter(user=obj).exists()

    def get_provider_name(self, obj):
        provider = ServiceProvider.objects.filter(user=obj).first()
        return provider.full_name if provider else None


class AdminServiceSerializer(serializers.ModelSerializer):
    provider_name = serializers.CharField(source='provider.full_name', read_only=True)
    provider_email = serializers.EmailField(source='provider.email', read_only=True)
    bookings_count = serializers.SerializerMethodField()

    class Meta:
        model = Service
        fields = [
            'id', 'name', 'category', 'description', 'price', 'duration_minutes',
            'provider_name', 'provider_email', 'bookings_count',
        ]

    def get_bookings_count(self, obj):
        return obj.bookings.count()


class AdminBookingSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source='service.name', read_only=True)
    provider_name = serializers.CharField(source='service.provider.full_name', read_only=True)
    customer_email = serializers.EmailField(source='user.email', read_only=True)
    service_price = serializers.DecimalField(source='service.price', max_digits=8, decimal_places=2, read_only=True)
    rating = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            'id', 'service', 'service_name', 'provider_name', 'customer_email',
            'name', 'contact', 'status', 'date', 'time', 'location',
            'description', 'cancellation_reason', 'service_price', 'rating', 'created_at',
        ]
        read_only_fields = ['id', 'service', 'service_name', 'provider_name', 'customer_email',
                            'name', 'contact', 'date', 'time', 'location', 'description',
                            'cancellation_reason', 'service_price', 'rating', 'created_at']

    def get_rating(self, obj):
        try:
            return obj.feedback.rating
        except Exception:
            return None


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'email', 'subject', 'message', 'is_read', 'created_at']
        read_only_fields = ['id', 'is_read', 'created_at']


class ContactMessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ['name', 'email', 'subject', 'message']


class ActivityLogSerializer(serializers.ModelSerializer):
    user_email = serializers.SerializerMethodField()

    class Meta:
        model = ActivityLog
        fields = ['id', 'user', 'user_email', 'action', 'description', 'metadata', 'ip_address', 'created_at']

    def get_user_email(self, obj):
        return obj.user.email if obj.user else 'System'
