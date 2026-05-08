# apps/market_data/urls.py
from rest_framework.routers import DefaultRouter
from .views import CryptoPriceViewSet
router = DefaultRouter()
router.register('prices', CryptoPriceViewSet, basename='crypto-price')
urlpatterns = router.urls