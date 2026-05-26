# apps/alerts/admin.py
from django.contrib import admin
from .models import PriceAlert, AlertNotificationLog

@admin.register(PriceAlert)
class PriceAlertAdmin(admin.ModelAdmin):
    list_display  = ['user', 'coin', 'direction', 'threshold',
                     'status', 'triggered_at']
    list_filter   = ['status', 'coin', 'direction']
    search_fields = ['user__username']

admin.site.register(AlertNotificationLog)