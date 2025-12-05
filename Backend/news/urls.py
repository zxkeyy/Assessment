from rest_framework import routers
from .views import ArticleViewSet, TopHeadlinesViewSet

router = routers.DefaultRouter()
router.register(r'articles', ArticleViewSet, basename='articles')
router.register(r'top-headlines', TopHeadlinesViewSet, basename='top-headlines')

urlpatterns = router.urls
