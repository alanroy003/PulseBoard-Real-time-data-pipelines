# apps/market_data/models.py
from django.db import models
from django.utils import timezone


class CoinMetadata(models.Model):
    coin_id      = models.CharField(max_length=64, unique=True)
    symbol       = models.CharField(max_length=16)
    name         = models.CharField(max_length=128)
    last_updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.symbol} ({self.coin_id})"
    
class CryptoPrice(models.Model):
    coin           = models.ForeignKey(CoinMetadata, on_delete=models.CASCADE,
                                        related_name='prices')
    price_usd      = models.DecimalField(max_digits=20, decimal_places=8)
    market_cap     = models.BigIntegerField(null=True)
    volume_24h     = models.BigIntegerField(null=True)
    change_24h_pct = models.DecimalField(max_digits=8, decimal_places=4, null=True)
    fetched_at     = models.DateTimeField(default=timezone.now)

    class Meta:
        indexes = [
            models.Index(fields=['coin', '-fetched_at'], name='idx_price_coin_time')
        ]
        constraints = [
            models.UniqueConstraint(fields=['coin', 'fetched_at'],
                                    name='uq_price_coin_time')
        ]
        ordering = ['-fetched_at']