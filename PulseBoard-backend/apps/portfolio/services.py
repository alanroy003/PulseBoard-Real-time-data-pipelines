# apps/portfolio/services.py
from decimal import Decimal
from django.utils import timezone
from apps.market_data.models import CoinMetadata, CryptoPrice
from .models import PortfolioHolding, PortfolioTransaction


def add_holding(user, coin_id: str, quantity: float,
                price_per_coin: float, tx_date, note: str = '') -> PortfolioHolding:
    """
    Adds a buy transaction and updates (or creates) the holding.
    Recalculates average buy price using weighted average.
    """
    coin = CoinMetadata.objects.get(coin_id=coin_id)
    qty  = Decimal(str(quantity))
    ppc  = Decimal(str(price_per_coin))

    holding, created = PortfolioHolding.objects.get_or_create(
        user=user, coin=coin,
        defaults={'quantity': qty, 'avg_buy_price': ppc}
    )

    if not created:
        # Weighted average: (old_qty × old_avg + new_qty × new_price) / total_qty
        old_cost     = holding.quantity * holding.avg_buy_price
        new_cost     = qty * ppc
        new_quantity = holding.quantity + qty
        holding.avg_buy_price = (old_cost + new_cost) / new_quantity
        holding.quantity      = new_quantity
        holding.save(update_fields=['quantity', 'avg_buy_price'])

    PortfolioTransaction.objects.create(
        holding=holding, tx_type='buy',
        quantity=qty, price_per_coin=ppc,
        total_cost=qty * ppc, tx_date=tx_date, note=note
    )
    return holding


def remove_holding(user, coin_id: str, quantity: float,
                   price_per_coin: float, tx_date, note: str = '') -> PortfolioHolding:
    """Records a sell transaction. Reduces quantity, removes holding if qty=0."""
    coin    = CoinMetadata.objects.get(coin_id=coin_id)
    qty     = Decimal(str(quantity))
    ppc     = Decimal(str(price_per_coin))
    holding = PortfolioHolding.objects.get(user=user, coin=coin)

    PortfolioTransaction.objects.create(
        holding=holding, tx_type='sell',
        quantity=qty, price_per_coin=ppc,
        total_cost=qty * ppc, tx_date=tx_date, note=note
    )
    holding.quantity -= qty
    if holding.quantity <= 0:
        holding.delete()
        return None
    holding.save(update_fields=['quantity'])
    return holding


def refresh_portfolio_for_user(user) -> int:
    """
    Updates current_price, current_value, profit_loss, pnl_percent
    for every holding of this user using the latest CryptoPrice.
    Returns number of holdings updated.
    """
    updated = 0
    for holding in PortfolioHolding.objects.filter(user=user).select_related('coin'):
        latest = (CryptoPrice.objects
                  .filter(coin=holding.coin)
                  .order_by('-fetched_at')
                  .first())
        if latest:
            holding.current_price = latest.price_usd
            holding.recalculate()
            holding.save(update_fields=[
                'current_price', 'current_value',
                'cost_basis', 'profit_loss', 'pnl_percent', 'updated_at'
            ])
            updated += 1
    return updated


def refresh_all_portfolios() -> int:
    """
    Called by Celery after each price fetch.
    Updates every user's portfolio P&L. Returns total holdings updated.
    """
    from django.contrib.auth.models import User
    total = 0
    for user in User.objects.filter(portfolio_holdings__isnull=False).distinct():
        total += refresh_portfolio_for_user(user)
    return total