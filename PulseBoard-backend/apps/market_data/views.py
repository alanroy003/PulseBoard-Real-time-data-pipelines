# apps/market_data/views.py
from rest_framework import viewsets
from .models import CryptoPrice
from .serializers import CryptoPriceSerializer

class CryptoPriceViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CryptoPriceSerializer

    def get_queryset(self):
        qs = CryptoPrice.objects.select_related('coin')
        coin  = self.request.query_params.get('coin')
        start = self.request.query_params.get('start')
        end   = self.request.query_params.get('end')
        if coin:  qs = qs.filter(coin__coin_id=coin)
        if start: qs = qs.filter(fetched_at__gte=start)
        if end:   qs = qs.filter(fetched_at__lte=end)
        return qs