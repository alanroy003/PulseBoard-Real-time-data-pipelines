# apps/whales/urls.py
from rest_framework.routers import DefaultRouter
from .views import WhaleTransactionViewSet
router = DefaultRouter()
router.register('transactions', WhaleTransactionViewSet, basename='whale')
urlpatterns = router.urls