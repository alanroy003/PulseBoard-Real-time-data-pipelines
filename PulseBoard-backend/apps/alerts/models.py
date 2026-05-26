# apps/alerts/models.py
from django.db import models
from django.contrib.auth.models import User
from apps.market_data.models import CoinMetadata


class PriceAlert(models.Model):
    DIRECTION = [
        ('above', 'Price goes above'),
        ('below', 'Price goes below'),
    ]
    STATUS = [
        ('active',    'Active'),
        ('triggered', 'Triggered'),
        ('cancelled', 'Cancelled'),
    ]

    user      = models.ForeignKey(User, on_delete=models.CASCADE,
                                   related_name='price_alerts')
    coin      = models.ForeignKey(CoinMetadata, on_delete=models.CASCADE,
                                   related_name='alerts')
    direction = models.CharField(max_length=5, choices=DIRECTION)
    threshold = models.DecimalField(max_digits=20, decimal_places=8)
    # Price at the time the alert fired (for history display)
    triggered_at_price = models.DecimalField(max_digits=20, decimal_places=8,
                                              null=True, blank=True)
    status     = models.CharField(max_length=10, choices=STATUS, default='active')
    # If True: alert re-arms after being triggered (e.g. daily alerts)
    repeat     = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    triggered_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
        indexes  = [
            models.Index(fields=['status', 'coin'], name='idx_alert_status_coin'),
        ]

    def __str__(self):
        return (f"{self.user.username}: {self.coin.symbol} "
                f"{self.direction} ${self.threshold} [{self.status}]")


class AlertNotificationLog(models.Model):
    """
    Keeps a record of every notification sent.
    Prevents sending duplicate emails if Celery retries.
    """
    alert      = models.ForeignKey(PriceAlert, on_delete=models.CASCADE,
                                    related_name='notification_logs')
    channel    = models.CharField(max_length=16, default='email')  # email | push
    sent_at    = models.DateTimeField(auto_now_add=True)
    success    = models.BooleanField(default=True)
    error_msg  = models.TextField(blank=True)

    class Meta:
        ordering = ['-sent_at']