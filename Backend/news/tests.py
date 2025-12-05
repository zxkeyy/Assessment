from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from unittest.mock import patch, MagicMock

from .services import fetch_articles
from .serializers import ArticleSerializer


class ArticleSerializerTests(TestCase):
    """Tests for ArticleSerializer"""

    def test_valid_article_serialization(self):
        """Test serializing a valid article"""
        article_data = {
            "title": "Test Article",
            "source": {"id": "bbc-news", "name": "BBC News"},
            "author": "John Doe",
            "description": "This is a test article description",
            "url": "https://example.com/article",
            "urlToImage": "https://example.com/image.jpg",
            "publishedAt": "2025-12-05T10:00:00Z",
            "content": "This is the article content truncated to 200 chars."
        }
        serializer = ArticleSerializer(data=article_data)
        self.assertTrue(serializer.is_valid())

    def test_article_with_null_fields(self):
        """Test serializing article with null optional fields"""
        article_data = {
            "title": "Test Article",
            "source": {"id": "cnn", "name": "CNN"},
            "author": None,
            "description": None,
            "url": "https://example.com/article",
            "urlToImage": None,
            "publishedAt": "2025-12-05T10:00:00Z",
            "content": None
        }
        serializer = ArticleSerializer(data=article_data)
        self.assertTrue(serializer.is_valid())

    def test_article_missing_required_field(self):
        """Test serializing article missing required title field"""
        article_data = {
            "source": {"id": "bbc-news", "name": "BBC News"},
            "author": "John Doe",
            "description": "Test description",
            "url": "https://example.com/article",
            "urlToImage": "https://example.com/image.jpg",
            "publishedAt": "2025-12-05T10:00:00Z",
            "content": "Test content"
        }
        serializer = ArticleSerializer(data=article_data)
        self.assertFalse(serializer.is_valid())
        self.assertIn("title", serializer.errors)

    def test_article_invalid_url(self):
        """Test serializing article with invalid URL"""
        article_data = {
            "title": "Test Article",
            "source": {"id": "bbc-news", "name": "BBC News"},
            "author": "John Doe",
            "description": "Test description",
            "url": "not-a-valid-url",
            "urlToImage": "https://example.com/image.jpg",
            "publishedAt": "2025-12-05T10:00:00Z",
            "content": "Test content"
        }
        serializer = ArticleSerializer(data=article_data)
        self.assertFalse(serializer.is_valid())
        self.assertIn("url", serializer.errors)

    def test_article_invalid_urlToImage(self):
        """Test serializing article with invalid urlToImage"""
        article_data = {
            "title": "Test Article",
            "source": {"id": "bbc-news", "name": "BBC News"},
            "author": "John Doe",
            "description": "Test description",
            "url": "https://example.com/article",
            "urlToImage": "not-a-valid-url",
            "publishedAt": "2025-12-05T10:00:00Z",
            "content": "Test content"
        }
        serializer = ArticleSerializer(data=article_data)
        self.assertFalse(serializer.is_valid())
        self.assertIn("urlToImage", serializer.errors)


class FetchArticlesServiceTests(TestCase):
    """Tests for fetch_articles service function"""

    @patch('news.services.requests.get')
    @patch('news.services.requests.Request')
    def test_fetch_articles_success(self, mock_request, mock_get):
        """Test successful API call"""
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "status": "ok",
            "totalResults": 2,
            "articles": [
                {"title": "Article 1", "url": "https://example.com/1"},
                {"title": "Article 2", "url": "https://example.com/2"}
            ]
        }
        mock_get.return_value = mock_response
        
        # Mock the Request for URL printing
        mock_prepared = MagicMock()
        mock_prepared.url = "https://newsapi.org/v2/everything?q=test"
        mock_request.return_value.prepare.return_value = mock_prepared

        params = {"q": "test"}
        result = fetch_articles(params)

        self.assertEqual(result["status"], "ok")
        self.assertEqual(result["totalResults"], 2)
        self.assertEqual(len(result["articles"]), 2)

    @patch('news.services.requests.get')
    @patch('news.services.requests.Request')
    def test_fetch_articles_api_error(self, mock_request, mock_get):
        """Test API error response"""
        mock_response = MagicMock()
        mock_response.status_code = 401
        mock_response.text = '{"status":"error","code":"apiKeyInvalid"}'
        mock_get.return_value = mock_response
        
        # Mock the Request for URL printing
        mock_prepared = MagicMock()
        mock_prepared.url = "https://newsapi.org/v2/everything?q=test"
        mock_request.return_value.prepare.return_value = mock_prepared

        params = {"q": "test"}
        result = fetch_articles(params)

        self.assertEqual(result, {"articles": []})

    @patch('news.services.requests.get')
    @patch('news.services.requests.Request')
    def test_fetch_articles_with_pagination(self, mock_request, mock_get):
        """Test API call with pagination parameters"""
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "status": "ok",
            "totalResults": 100,
            "articles": [{"title": "Article 1"}]
        }
        mock_get.return_value = mock_response
        
        # Mock the Request for URL printing
        mock_prepared = MagicMock()
        mock_prepared.url = "https://newsapi.org/v2/everything?q=test&page=2&pageSize=10"
        mock_request.return_value.prepare.return_value = mock_prepared

        params = {"q": "test", "page": 2, "pageSize": 10}
        result = fetch_articles(params)

        self.assertEqual(result["status"], "ok")
        mock_get.assert_called_once()


class ArticleViewSetTests(APITestCase):
    """Tests for ArticleViewSet API endpoints"""

    @patch('news.views.fetch_articles')
    def test_list_articles_default_params(self, mock_fetch):
        """Test listing articles with default parameters"""
        mock_fetch.return_value = {
            "status": "ok",
            "totalResults": 1,
            "articles": [
                {
                    "title": "Test Article",
                    "source": {"id": "test", "name": "Test Source"},
                    "author": "Test Author",
                    "description": "Test description",
                    "url": "https://example.com/article",
                    "urlToImage": "https://example.com/image.jpg",
                    "publishedAt": "2025-12-05T10:00:00Z",
                    "content": "Test content"
                }
            ]
        }

        url = reverse('articles-list')
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("articles", response.data)
        self.assertIn("totalResults", response.data)
        self.assertEqual(response.data["page"], 1)
        self.assertEqual(response.data["pageSize"], 50)

    @patch('news.views.fetch_articles')
    def test_list_articles_with_search_query(self, mock_fetch):
        """Test listing articles with search query"""
        mock_fetch.return_value = {
            "status": "ok",
            "totalResults": 1,
            "articles": [
                {
                    "title": "Python Article",
                    "source": {"id": "dev", "name": "Dev.to"},
                    "author": "Python Dev",
                    "description": "Python programming",
                    "url": "https://dev.to/article",
                    "urlToImage": "https://dev.to/image.jpg",
                    "publishedAt": "2025-12-05T10:00:00Z",
                    "content": "Python article content"
                }
            ]
        }

        url = reverse('articles-list')
        response = self.client.get(url, {"q": "python"})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        mock_fetch.assert_called_once()
        call_args = mock_fetch.call_args[0][0]
        self.assertEqual(call_args["q"], "python")

    @patch('news.views.fetch_articles')
    def test_list_articles_with_pagination(self, mock_fetch):
        """Test listing articles with pagination parameters"""
        mock_fetch.return_value = {
            "status": "ok",
            "totalResults": 100,
            "articles": []
        }

        url = reverse('articles-list')
        response = self.client.get(url, {"page": 2, "pageSize": 10})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        call_args = mock_fetch.call_args[0][0]
        self.assertEqual(call_args["page"], 2)
        self.assertEqual(call_args["pageSize"], 10)
        self.assertEqual(response.data["page"], 2)
        self.assertEqual(response.data["pageSize"], 10)

    @patch('news.views.fetch_articles')
    def test_list_articles_with_date_filters(self, mock_fetch):
        """Test listing articles with date filters"""
        mock_fetch.return_value = {
            "status": "ok",
            "totalResults": 0,
            "articles": []
        }

        url = reverse('articles-list')
        response = self.client.get(url, {
            "from": "2025-12-01",
            "to": "2025-12-05"
        })

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        call_args = mock_fetch.call_args[0][0]
        self.assertEqual(call_args["from"], "2025-12-01")
        self.assertEqual(call_args["to"], "2025-12-05")

    @patch('news.views.fetch_articles')
    def test_list_articles_with_source_filter(self, mock_fetch):
        """Test listing articles with source filter"""
        mock_fetch.return_value = {
            "status": "ok",
            "totalResults": 0,
            "articles": []
        }

        url = reverse('articles-list')
        response = self.client.get(url, {"source": "bbc-news"})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        call_args = mock_fetch.call_args[0][0]
        self.assertEqual(call_args["sources"], "bbc-news")

    @patch('news.views.fetch_articles')
    def test_list_articles_with_domains_filter(self, mock_fetch):
        """Test listing articles with domains filter"""
        mock_fetch.return_value = {
            "status": "ok",
            "totalResults": 0,
            "articles": []
        }

        url = reverse('articles-list')
        response = self.client.get(url, {"domains": "bbc.co.uk,techcrunch.com"})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        call_args = mock_fetch.call_args[0][0]
        self.assertEqual(call_args["domains"], "bbc.co.uk,techcrunch.com")

    @patch('news.views.fetch_articles')
    def test_list_articles_with_language_filter(self, mock_fetch):
        """Test listing articles with language filter"""
        mock_fetch.return_value = {
            "status": "ok",
            "totalResults": 0,
            "articles": []
        }

        url = reverse('articles-list')
        response = self.client.get(url, {"language": "de"})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        call_args = mock_fetch.call_args[0][0]
        self.assertEqual(call_args["language"], "de")

    @patch('news.views.fetch_articles')
    def test_list_articles_with_sort_filter(self, mock_fetch):
        """Test listing articles with sortBy filter"""
        mock_fetch.return_value = {
            "status": "ok",
            "totalResults": 0,
            "articles": []
        }

        url = reverse('articles-list')
        response = self.client.get(url, {"sortBy": "relevancy"})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        call_args = mock_fetch.call_args[0][0]
        self.assertEqual(call_args["sortBy"], "relevancy")

    @patch('news.views.fetch_articles')
    def test_list_articles_empty_response(self, mock_fetch):
        """Test listing articles when API returns empty results"""
        mock_fetch.return_value = {
            "status": "ok",
            "totalResults": 0,
            "articles": []
        }

        url = reverse('articles-list')
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["articles"], [])
        self.assertEqual(response.data["totalResults"], 0)

    @patch('news.views.fetch_articles')
    def test_list_articles_default_query(self, mock_fetch):
        """Test that default query 'news' is used when no q param provided"""
        mock_fetch.return_value = {
            "status": "ok",
            "totalResults": 0,
            "articles": []
        }

        url = reverse('articles-list')
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        call_args = mock_fetch.call_args[0][0]
        self.assertEqual(call_args["q"], "news")


class URLRoutingTests(APITestCase):
    """Tests for URL routing"""

    def test_articles_list_url(self):
        """Test that articles list URL is correctly routed"""
        url = reverse('articles-list')
        self.assertEqual(url, '/api/articles/')

    @patch('news.views.fetch_articles')
    def test_api_root_endpoint(self, mock_fetch):
        """Test that API root endpoint is accessible"""
        response = self.client.get('/api/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
