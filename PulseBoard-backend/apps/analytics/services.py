# apps/analytics/services.py
from apps.whales.models import WhaleTransaction
from django.db.models import Sum, Count
from datetime import timedelta
from django.utils import timezone

def get_whale_stats(hours=24):
    since = timezone.now() - timedelta(hours=hours)
    return WhaleTransaction.objects.filter(tx_at__gte=since).aggregate(
        total_usd=Sum('quote_amount'),
        total_txns=Count('id'),
    )

def get_whale_by_symbol(hours=24):
    since = timezone.now() - timedelta(hours=hours)
    return (
        WhaleTransaction.objects
        .filter(tx_at__gte=since)
        .values('base_symbol')
        .annotate(total_usd=Sum('quote_amount'), count=Count('id'))
        .order_by('-total_usd')
    )