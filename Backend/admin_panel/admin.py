from django.contrib import admin
from .models import ActivityLog, ContactMessage


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ('action', 'user', 'description', 'created_at')
    list_filter = ('action', 'created_at')
    search_fields = ('description', 'user__email')


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('subject', 'name', 'email', 'is_read', 'created_at')
    list_filter = ('is_read',)
