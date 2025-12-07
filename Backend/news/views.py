from rest_framework import viewsets, status
from rest_framework.response import Response
from django.core.cache import cache

from .services import fetch_articles
from .serializers import ArticleSerializer

# Cache configuration
CACHE_TIMEOUT = 600  # 10 minutes

# API endpoints
EVERYTHING_ENDPOINT = "everything"
TOP_HEADLINES_ENDPOINT = "top-headlines"

# Default values
DEFAULT_QUERY = "world"
DEFAULT_SORT_BY = "relevancy"
DEFAULT_PAGE_SIZE_EVERYTHING = 15
DEFAULT_PAGE_SIZE_TOP_HEADLINES = 20
DEFAULT_COUNTRY = "us"

# Cache key prefixes
ARTICLES_CACHE_PREFIX = "articles_"
TOP_HEADLINES_CACHE_PREFIX = "top_headlines_"


class ArticleViewSet(viewsets.ViewSet):
    """ViewSet for the /everything endpoint - search all articles"""
    
    def list(self, request):
        # Build cache key based on query params
        cache_key = ARTICLES_CACHE_PREFIX + request.GET.urlencode()

        cached_data = cache.get(cache_key)
        if cached_data:
            return Response(cached_data)

        # Build params for NewsAPI - only include non-empty values
        # NewsAPI requires at least one of: q, qInTitle, sources, domains
        params = {
            "sortBy": DEFAULT_SORT_BY,
            "pageSize": DEFAULT_PAGE_SIZE_EVERYTHING,
            "q": request.GET.get("q", DEFAULT_QUERY),
        }

        # Add optional filters only if provided
        if request.GET.get("from"):
            params["from"] = request.GET.get("from")

        if request.GET.get("to"):
            params["to"] = request.GET.get("to")

        if request.GET.get("source"):
            params["sources"] = request.GET.get("source")

        if request.GET.get("sortBy"):
            params["sortBy"] = request.GET.get("sortBy")

        if request.GET.get("pageSize"):
            params["pageSize"] = int(request.GET.get("pageSize"))

        if request.GET.get("page"):
            params["page"] = int(request.GET.get("page"))

        if request.GET.get("language"):
            params["language"] = request.GET.get("language")

        if request.GET.get("domains"):
            params["domains"] = request.GET.get("domains")

        if request.GET.get("excludeDomains"):
            params["excludeDomains"] = request.GET.get("excludeDomains")

        if request.GET.get("searchIn"):
            params["searchIn"] = request.GET.get("searchIn")

        raw_data, error = fetch_articles(params, endpoint=EVERYTHING_ENDPOINT)
        
        # Handle error from NewsAPI
        if error:
            return Response(
                {
                    "error": error.get("message", "An error occurred"),
                    "code": error.get("code", "unknown"),
                    "status": error.get("status", "error")
                },
                status=error.get("http_status", status.HTTP_400_BAD_REQUEST)
            )
        
        articles = raw_data.get("articles", [])

        serializer = ArticleSerializer(articles, many=True)
        data = serializer.data

        # Include total results for pagination info
        response_data = {
            "articles": data,
            "totalResults": raw_data.get("totalResults", 0),
            "page": params.get("page", 1),
            "pageSize": params.get("pageSize", DEFAULT_PAGE_SIZE_EVERYTHING)
        }

        # Cache
        cache.set(cache_key, response_data, CACHE_TIMEOUT)

        return Response(response_data)


class TopHeadlinesViewSet(viewsets.ViewSet):
    """ViewSet for the /top-headlines endpoint - top and breaking headlines"""
    
    def list(self, request):
        # Build cache key based on query params
        cache_key = TOP_HEADLINES_CACHE_PREFIX + request.GET.urlencode()

        cached_data = cache.get(cache_key)
        if cached_data:
            return Response(cached_data)

        # Build params for NewsAPI top-headlines
        # Requires at least one of: sources, q, language, country, category
        params = {
            "pageSize": DEFAULT_PAGE_SIZE_TOP_HEADLINES,
            "country": request.GET.get("country", DEFAULT_COUNTRY),
        }

        # Add optional filters only if provided
        # Note: country/category can't be mixed with sources
        if request.GET.get("sources"):
            # If sources is provided, remove country (can't mix them)
            del params["country"]
            params["sources"] = request.GET.get("sources")

        if request.GET.get("category"):
            params["category"] = request.GET.get("category")

        if request.GET.get("q"):
            params["q"] = request.GET.get("q")

        if request.GET.get("pageSize"):
            params["pageSize"] = int(request.GET.get("pageSize"))

        if request.GET.get("page"):
            params["page"] = int(request.GET.get("page"))

        raw_data, error = fetch_articles(params, endpoint=TOP_HEADLINES_ENDPOINT)
        
        # Handle error from NewsAPI
        if error:
            return Response(
                {
                    "error": error.get("message", "An error occurred"),
                    "code": error.get("code", "unknown"),
                    "status": error.get("status", "error")
                },
                status=error.get("http_status", status.HTTP_400_BAD_REQUEST)
            )
        
        articles = raw_data.get("articles", [])

        serializer = ArticleSerializer(articles, many=True)
        data = serializer.data

        # Include total results for pagination info
        response_data = {
            "articles": data,
            "totalResults": raw_data.get("totalResults", 0),
            "page": params.get("page", 1),
            "pageSize": params.get("pageSize", DEFAULT_PAGE_SIZE_TOP_HEADLINES)
        }

        # Cache
        cache.set(cache_key, response_data, CACHE_TIMEOUT)

        return Response(response_data)