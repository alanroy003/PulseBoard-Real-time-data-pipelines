# apps/pipeline/fetchers/crypto.py
import requests
from django.conf import settings
from apps.market_data.models import CoinMetadata, CryptoPrice

COINS = ['bitcoin', 'ethereum', 'binancecoin', 'solana']

def fetch_crypto_prices():
    resp = requests.get(
        f"{settings.COINGECKO_BASE_URL}/coins/markets",
        params={'vs_currency': 'usd', 'ids': ','.join(COINS)},
        timeout=10
    )
    resp.raise_for_status()
    saved = 0
    for item in resp.json():
        coin, _ = CoinMetadata.objects.get_or_create(
            coin_id=item['id'],
            defaults={'symbol': item['symbol'].upper(), 'name': item['name']}
        )
        _, created = CryptoPrice.objects.get_or_create(
            coin=coin,
            fetched_at=item['last_updated'],
            defaults={
                'price_usd':      item['current_price'],
                'market_cap':     item['market_cap'],
                'volume_24h':     item['total_volume'],
                'change_24h_pct': item['price_change_percentage_24h'],
            }
        )
        if created:
            saved += 1
    return saved