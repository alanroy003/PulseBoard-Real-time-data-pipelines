# apps/alerts/urls.py
from rest_framework.routers import DefaultRouter
from .views import PriceAlertViewSet

router = DefaultRouter()
router.register('', PriceAlertViewSet, basename='alert')
urlpatterns = router.urls