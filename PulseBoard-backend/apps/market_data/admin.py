# apps/market_data/admin.py

from django.contrib import admin


from .models import CoinMetadata, CryptoPrice
admin.site.register(CoinMetadata)
admin.site.register(CryptoPrice)