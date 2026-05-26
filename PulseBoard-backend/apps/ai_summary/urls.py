# apps/ai_summary/urls.py
from rest_framework.routers import DefaultRouter
from .views import MarketSummaryViewSet

router = DefaultRouter()
router.register('', MarketSummaryViewSet, basename='market-summary')
urlpatterns = router.urls