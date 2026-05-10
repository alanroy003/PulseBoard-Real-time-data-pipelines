# apps/whales/models.py

from django.db import models
from django.utils import timezone


class WhaleTransaction(models.Model):
    # Identity — CMC DEX trade data
    pair_name    = models.CharField(max_length=64)      # 'WETH/USDC'
    dex_name     = models.CharField(max_length=64)      # 'Uniswap V3'
    network      = models.CharField(max_length=32)      # 'ethereum'
    base_symbol  = models.CharField(max_length=16)      # 'WETH'
    quote_symbol = models.CharField(max_length=16)      # 'USDC'
    tx_hash      = models.CharField(max_length=256, unique=True)

    # Value
    base_amount  = models.DecimalField(max_digits=30, decimal_places=8)
    quote_amount = models.DecimalField(max_digits=20, decimal_places=2)
    # ↑ quote_amount in USD-pegged token — this is our "USD value"
    price_usd    = models.DecimalField(max_digits=20, decimal_places=8)
    trade_type   = models.CharField(max_length=8, default='')   # 'buy' | 'sell'

    # Timestamps
    tx_at      = models.DateTimeField()
    fetched_at = models.DateTimeField(default=timezone.now)

    class Meta:
        indexes = [
            models.Index(fields=['-tx_at'],               name='idx_whale_tx_time'),
            models.Index(fields=['base_symbol', '-tx_at'], name='idx_whale_symbol_time'),
            models.Index(fields=['-quote_amount'],         name='idx_whale_usd'),
        ]
        ordering = ['-tx_at']

    def __str__(self):
        return (f"{self.trade_type.upper()} {self.base_symbol} "
                f"${self.quote_amount:,.0f} on {self.dex_name}")