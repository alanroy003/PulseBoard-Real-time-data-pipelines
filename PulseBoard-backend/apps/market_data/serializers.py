# apps/market_data/serializers.py
from rest_framework import serializers
from .models import CoinMetadata, CryptoPrice

class CoinSerializer(serializers.ModelSerializer):
    class Meta:
        model = CoinMetadata
        fields = ['coin_id', 'symbol', 'name']

class CryptoPriceSerializer(serializers.ModelSerializer):
    coin = CoinSerializer(read_only=True)
    class Meta:
        model = CryptoPrice
        fields = ['id','coin','price_usd','market_cap','volume_24h','change_24h_pct','fetched_at']