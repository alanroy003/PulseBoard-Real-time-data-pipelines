# apps/whales/views.py
from rest_framework import viewsets
from .models import WhaleTransaction
from .serializers import WhaleTransactionSerializer

class WhaleTransactionViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = WhaleTransactionSerializer

    def get_queryset(self):
        qs       = WhaleTransaction.objects.all()
        symbol   = self.request.query_params.get('symbol')
        min_usd  = self.request.query_params.get('min_usd')
        dex      = self.request.query_params.get('dex')
        trade_type = self.request.query_params.get('type')
        if symbol:     qs = qs.filter(base_symbol=symbol.upper())
        if min_usd:    qs = qs.filter(quote_amount__gte=float(min_usd))
        if dex:        qs = qs.filter(dex_name__icontains=dex)
        if trade_type: qs = qs.filter(trade_type=trade_type.lower())
        return qs