# apps/ai_summary/views.py
from datetime import date
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import MarketSummary
from .serializers import MarketSummarySerializer, MarketSummaryListSerializer


class MarketSummaryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    GET /api/ai-summary/            — list all summaries (newest first)
    GET /api/ai-summary/{id}/       — single summary with full context
    GET /api/ai-summary/today/      — today's summary
    GET /api/ai-summary/latest/     — most recent summary
    POST /api/ai-summary/generate/  — manually trigger generation (admin only)
    """
    permission_classes = [permissions.AllowAny]

    def get_serializer_class(self):
        if self.action == 'list':
            return MarketSummaryListSerializer
        return MarketSummarySerializer

    def get_queryset(self):
        return MarketSummary.objects.all().order_by('-date')

    @action(detail=False, methods=['get'])
    def today(self, request):
        summary = MarketSummary.objects.filter(date=date.today()).first()
        if not summary:
            return Response(
                {'detail': "Today's summary hasn't been generated yet. "
                           "Check back after midnight."},
                status=status.HTTP_404_NOT_FOUND
            )
        return Response(MarketSummarySerializer(summary).data)

    @action(detail=False, methods=['get'])
    def latest(self, request):
        summary = MarketSummary.objects.order_by('-date').first()
        if not summary:
            return Response({'detail': 'No summaries generated yet.'},
                            status=status.HTTP_404_NOT_FOUND)
        return Response(MarketSummarySerializer(summary).data)

    @action(detail=False, methods=['post'],
            permission_classes=[permissions.IsAdminUser])
    def generate(self, request):
        """
        Manually trigger summary generation.
        Only accessible to admin users.
        Useful for generating a summary on-demand without waiting for midnight.
        """
        from apps.pipeline.tasks import generate_ai_market_summary
        result = generate_ai_market_summary.delay()
        return Response({
            'detail': 'Summary generation queued.',
            'task_id': result.id,
        })