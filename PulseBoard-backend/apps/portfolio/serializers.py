# apps/portfolio/serializers.py
from rest_framework import serializers
from .models import PortfolioHolding, PortfolioTransaction


class PortfolioTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model  = PortfolioTransaction
        fields = ['id', 'tx_type', 'quantity', 'price_per_coin',
                  'total_cost', 'note', 'tx_date', 'created_at']
        read_only_fields = ['id', 'total_cost', 'created_at']

    def validate(self, data):
        data['total_cost'] = data['quantity'] * data['price_per_coin']
        return data


class PortfolioHoldingSerializer(serializers.ModelSerializer):
    coin_id      = serializers.CharField(source='coin.coin_id', read_only=True)
    coin_symbol  = serializers.CharField(source='coin.symbol',  read_only=True)
    coin_name    = serializers.CharField(source='coin.name',    read_only=True)
    transactions = PortfolioTransactionSerializer(many=True, read_only=True)

    class Meta:
        model  = PortfolioHolding
        fields = ['id', 'coin_id', 'coin_symbol', 'coin_name',
                  'quantity', 'avg_buy_price',
                  'current_price', 'current_value',
                  'cost_basis', 'profit_loss', 'pnl_percent',
                  'created_at', 'updated_at', 'transactions']
        read_only_fields = ['id', 'current_price', 'current_value',
                            'cost_basis', 'profit_loss', 'pnl_percent',
                            'created_at', 'updated_at']


class AddHoldingSerializer(serializers.Serializer):
    """Used for POST /portfolio/holdings/ — add a buy transaction."""
    coin_id        = serializers.CharField()
    quantity       = serializers.DecimalField(max_digits=20, decimal_places=8,
                                               min_value=0.00000001)
    price_per_coin = serializers.DecimalField(max_digits=20, decimal_places=8,
                                               min_value=0.01)
    tx_date        = serializers.DateField()
    note           = serializers.CharField(required=False, default='', allow_blank=True)

    def validate_coin_id(self, value):
        from apps.market_data.models import CoinMetadata
        if not CoinMetadata.objects.filter(coin_id=value).exists():
            raise serializers.ValidationError(
                f"'{value}' is not a tracked coin. "
                f"Use: bitcoin, ethereum, binancecoin, solana"
            )
        return value


class SellSerializer(serializers.Serializer):
    """Used for POST /portfolio/holdings/{id}/sell/"""
    quantity       = serializers.DecimalField(max_digits=20, decimal_places=8,
                                               min_value=0.00000001)
    price_per_coin = serializers.DecimalField(max_digits=20, decimal_places=8,
                                               min_value=0.01)
    tx_date        = serializers.DateField()
    note           = serializers.CharField(required=False, default='', allow_blank=True)