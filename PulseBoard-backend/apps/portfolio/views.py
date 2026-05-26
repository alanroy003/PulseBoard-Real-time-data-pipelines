# apps/portfolio/views.py
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import PortfolioHolding
from .serializers import (
    PortfolioHoldingSerializer, AddHoldingSerializer, SellSerializer
)
from .services import add_holding, remove_holding, refresh_portfolio_for_user


class PortfolioViewSet(viewsets.ModelViewSet):
    """
    GET  /api/portfolio/holdings/          — list user's holdings
    POST /api/portfolio/holdings/          — add buy transaction
    GET  /api/portfolio/holdings/{id}/     — single holding + transactions
    POST /api/portfolio/holdings/{id}/sell/ — record a sell
    POST /api/portfolio/holdings/refresh/  — force P&L recalculation
    """
    serializer_class   = PortfolioHoldingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (PortfolioHolding.objects
                .filter(user=self.request.user)
                .select_related('coin')
                .prefetch_related('transactions')
                .order_by('-current_value'))

    def create(self, request):
        s = AddHoldingSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        d = s.validated_data
        holding = add_holding(
            user=request.user,
            coin_id=d['coin_id'],
            quantity=float(d['quantity']),
            price_per_coin=float(d['price_per_coin']),
            tx_date=d['tx_date'],
            note=d.get('note', ''),
        )
        return Response(
            PortfolioHoldingSerializer(holding).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['post'])
    def sell(self, request, pk=None):
        holding = self.get_object()
        s = SellSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        d = s.validated_data

        if d['quantity'] > holding.quantity:
            return Response(
                {'error': f"Cannot sell {d['quantity']} — you only hold {holding.quantity}"},
                status=status.HTTP_400_BAD_REQUEST
            )
        result = remove_holding(
            user=request.user,
            coin_id=holding.coin.coin_id,
            quantity=float(d['quantity']),
            price_per_coin=float(d['price_per_coin']),
            tx_date=d['tx_date'],
            note=d.get('note', ''),
        )
        if result is None:
            return Response({'detail': 'Holding closed — all coins sold.'})
        return Response(PortfolioHoldingSerializer(result).data)

    @action(detail=False, methods=['post'])
    def refresh(self, request):
        """Force immediate P&L recalculation without waiting for next price fetch."""
        updated = refresh_portfolio_for_user(request.user)
        return Response({'holdings_updated': updated})

    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Returns total portfolio value, total cost, overall P&L."""
        holdings = self.get_queryset()
        total_value = sum(
            float(h.current_value or 0) for h in holdings
        )
        total_cost = sum(
            float(h.cost_basis or 0) for h in holdings
        )
        total_pnl  = total_value - total_cost
        pnl_pct    = round((total_pnl / total_cost * 100) if total_cost else 0, 4)
        return Response({
            'total_value_usd': round(total_value, 2),
            'total_cost_usd':  round(total_cost, 2),
            'total_pnl_usd':   round(total_pnl, 2),
            'total_pnl_pct':   pnl_pct,
            'holdings_count':  holdings.count(),
        })