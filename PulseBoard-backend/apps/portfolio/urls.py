# apps/portfolio/urls.py
from rest_framework.routers import DefaultRouter
from .views import PortfolioViewSet

router = DefaultRouter()
router.register('holdings', PortfolioViewSet, basename='portfolio-holding')
urlpatterns = router.urls