from rest_framework import viewsets, status
from rest_framework.response import Response
from django.core.cache import cache

from .services import fetch_articles
from .serializers import ArticleSerializer


class ArticleViewSet(viewsets.ViewSet):
    """ViewSet for the /everything endpoint - search all articles"""
    
    def list(self, request):
        # Build cache key based on query params
        cache_key = "articles_" + request.GET.urlencode()

        cached_data = cache.get(cache_key)
        #if cached_data:
            #return Response(cached_data)

        # Build params for NewsAPI - only include non-empty values
        # NewsAPI requires at least one of: q, qInTitle, sources, domains
        params = {
            "sortBy": "publishedAt",
            "pageSize": 15,
            "q": request.GET.get("q", "world"),  # Default to 'world' if no query provided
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

        raw_data, error = fetch_articles(params, endpoint="everything")
        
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
            "pageSize": params.get("pageSize", 50)
        }

        # Cache for 10 min
        cache.set(cache_key, response_data, 600)

        return Response(response_data)


class TopHeadlinesViewSet(viewsets.ViewSet):
    """ViewSet for the /top-headlines endpoint - top and breaking headlines"""
    
    def list(self, request):
        # Build cache key based on query params
        cache_key = "top_headlines_" + request.GET.urlencode()

        cached_data = cache.get(cache_key)
        # if cached_data:
        #     return Response(cached_data)

        # Build params for NewsAPI top-headlines
        # Requires at least one of: sources, q, language, country, category
        params = {
            "pageSize": 20,  # Default for top-headlines
            "country": request.GET.get("country", "us"),  # Default to US headlines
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

        raw_data, error = fetch_articles(params, endpoint="top-headlines")
        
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
            "pageSize": params.get("pageSize", 20)
        }

        # Cache for 10 min
        cache.set(cache_key, response_data, 600)

        return Response(response_data)