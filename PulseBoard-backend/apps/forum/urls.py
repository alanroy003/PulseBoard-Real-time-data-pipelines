# apps/forum/urls.py

from rest_framework_nested import routers
from .views import TagViewSet, PostViewSet, ReplyViewSet

router = routers.DefaultRouter()
router.register('tags',  TagViewSet,  basename='tag')
router.register('posts', PostViewSet, basename='post')

posts_router = routers.NestedDefaultRouter(router, 'posts', lookup='post')
posts_router.register('replies', ReplyViewSet, basename='post-replies')

urlpatterns = router.urls + posts_router.urls