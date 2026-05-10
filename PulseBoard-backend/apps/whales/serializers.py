# apps/whales/serializers.py
from rest_framework import serializers
from .models import WhaleTransaction

class WhaleTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model  = WhaleTransaction
        fields = [
            'id', 'pair_name', 'dex_name', 'network',
            'base_symbol', 'quote_symbol',
            'base_amount', 'quote_amount', 'price_usd',
            'trade_type', 'tx_hash', 'tx_at', 'fetched_at'
        ]