


from django.urls import path
from .views import whale_stats, whale_by_symbol

urlpatterns = [
    path('whale-stats/', whale_stats),
    path('whale-by-symbol/', whale_by_symbol),
]