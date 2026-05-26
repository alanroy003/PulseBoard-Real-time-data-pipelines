# apps/alerts/serializers.py
from rest_framework import serializers
from .models import PriceAlert, AlertNotificationLog


class PriceAlertSerializer(serializers.ModelSerializer):
    coin_id     = serializers.CharField(source='coin.coin_id', read_only=True)
    coin_symbol = serializers.CharField(source='coin.symbol',  read_only=True)

    class Meta:
        model  = PriceAlert
        fields = ['id', 'coin_id', 'coin_symbol', 'direction', 'threshold',
                  'status', 'repeat', 'triggered_at_price',
                  'triggered_at', 'created_at']
        read_only_fields = ['id', 'coin_id', 'coin_symbol', 'status',
                            'triggered_at_price', 'triggered_at', 'created_at']


class CreateAlertSerializer(serializers.Serializer):
    coin_id   = serializers.CharField()
    direction = serializers.ChoiceField(choices=['above', 'below'])
    threshold = serializers.DecimalField(max_digits=20, decimal_places=8,
                                          min_value=0.01)
    repeat    = serializers.BooleanField(default=False)

    def validate_coin_id(self, value):
        from apps.market_data.models import CoinMetadata
        if not CoinMetadata.objects.filter(coin_id=value).exists():
            raise serializers.ValidationError(f"'{value}' is not a tracked coin.")
        return value