# apps/portfolio/models.py
from django.db import models
from django.contrib.auth.models import User
from apps.market_data.models import CoinMetadata


class PortfolioHolding(models.Model):
    """
    One row per user per coin.
    Stores what the user owns and what they paid.
    P&L fields are updated automatically by Celery after every price fetch.
    """
    user        = models.ForeignKey(User, on_delete=models.CASCADE,
                                     related_name='portfolio_holdings')
    coin        = models.ForeignKey(CoinMetadata, on_delete=models.CASCADE,
                                     related_name='holdings')
    quantity    = models.DecimalField(max_digits=20, decimal_places=8)
    # Average purchase price (cost basis per coin)
    avg_buy_price = models.DecimalField(max_digits=20, decimal_places=8)

    # Auto-updated by Celery task after each price fetch
    current_price  = models.DecimalField(max_digits=20, decimal_places=8,
                                          null=True, blank=True)
    current_value  = models.DecimalField(max_digits=20, decimal_places=2,
                                          null=True, blank=True)
    cost_basis     = models.DecimalField(max_digits=20, decimal_places=2,
                                          null=True, blank=True)
    profit_loss    = models.DecimalField(max_digits=20, decimal_places=2,
                                          null=True, blank=True)
    pnl_percent    = models.DecimalField(max_digits=10, decimal_places=4,
                                          null=True, blank=True)

    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [('user', 'coin')]
        ordering = ['-current_value']

    def __str__(self):
        return f"{self.user.username} — {self.coin.symbol} × {self.quantity}"

    def recalculate(self):
        """
        Called by Celery task after a new price arrives.
        All maths happens here — view layer just reads the result.
        """
        if not self.current_price:
            return
        q = float(self.quantity)
        cp = float(self.current_price)
        ab = float(self.avg_buy_price)
        self.current_value = round(q * cp, 2)
        self.cost_basis    = round(q * ab, 2)
        self.profit_loss   = round(self.current_value - self.cost_basis, 2)
        self.pnl_percent   = round(
            ((cp - ab) / ab * 100) if ab else 0, 4
        )
class PortfolioTransaction(models.Model):
    """
    Audit trail of every buy/sell.
    Used to compute the average buy price when adding/selling coins.
    """
    TYPE = [('buy', 'Buy'), ('sell', 'Sell')]

    holding   = models.ForeignKey(PortfolioHolding, on_delete=models.CASCADE,
                                   related_name='transactions')
    tx_type   = models.CharField(max_length=4, choices=TYPE)
    quantity  = models.DecimalField(max_digits=20, decimal_places=8)
    price_per_coin = models.DecimalField(max_digits=20, decimal_places=8)
    # total = quantity × price_per_coin, stored for convenience
    total_cost = models.DecimalField(max_digits=20, decimal_places=2)
    note       = models.TextField(blank=True)
    tx_date    = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-tx_date', '-created_at']

    def __str__(self):
        return (f"{self.tx_type.upper()} {self.quantity} "
                f"{self.holding.coin.symbol} @ ${self.price_per_coin}")
