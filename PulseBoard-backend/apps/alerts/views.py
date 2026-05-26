# apps/alerts/views.py
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.market_data.models import CoinMetadata
from .models import PriceAlert
from .serializers import PriceAlertSerializer, CreateAlertSerializer


class PriceAlertViewSet(viewsets.ModelViewSet):
    """
    GET    /api/alerts/               — list user's alerts
    POST   /api/alerts/               — create alert
    DELETE /api/alerts/{id}/          — cancel alert
    POST   /api/alerts/{id}/cancel/   — cancel alert (explicit action)
    GET    /api/alerts/history/       — triggered alerts only
    """
    serializer_class   = PriceAlertSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (PriceAlert.objects
                .filter(user=self.request.user)
                .select_related('coin'))

    def create(self, request):
        s = CreateAlertSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        d    = s.validated_data
        coin = CoinMetadata.objects.get(coin_id=d['coin_id'])
        alert = PriceAlert.objects.create(
            user=request.user, coin=coin,
            direction=d['direction'],
            threshold=d['threshold'],
            repeat=d['repeat'],
        )
        return Response(
            PriceAlertSerializer(alert).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        alert = self.get_object()
        if alert.status == 'triggered':
            return Response({'error': 'Alert already triggered.'},
                            status=status.HTTP_400_BAD_REQUEST)
        alert.status = 'cancelled'
        alert.save(update_fields=['status'])
        return Response({'detail': 'Alert cancelled.'})

    @action(detail=False, methods=['get'])
    def history(self, request):
        """Returns only triggered alerts — for notification history view."""
        qs = (self.get_queryset()
              .filter(status='triggered')
              .order_by('-triggered_at'))
        return Response(PriceAlertSerializer(qs, many=True).data)