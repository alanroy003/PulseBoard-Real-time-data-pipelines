# apps/portfolio/admin.py
from django.contrib import admin
from .models import PortfolioHolding, PortfolioTransaction

@admin.register(PortfolioHolding)
class HoldingAdmin(admin.ModelAdmin):
    list_display = ['user', 'coin', 'quantity', 'current_value',
                    'profit_loss', 'pnl_percent', 'updated_at']
    list_filter  = ['coin']

@admin.register(PortfolioTransaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ['holding', 'tx_type', 'quantity',
                    'price_per_coin', 'tx_date']