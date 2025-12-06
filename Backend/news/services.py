# services.py
import requests
from django.conf import settings

def fetch_articles(params, endpoint="everything"):
    """
    Fetch articles from NewsAPI.
    
    Args:
        params: Query parameters for the API
        endpoint: Either 'everything' or 'top-headlines'
        
    Returns:
        tuple: (data, error) where error is None on success
    """
    headers = {
        "X-Api-Key": settings.NEWSAPI_KEY
    }
    
    url = f"{settings.NEWS_API_URL}/{endpoint}"
    
    try:
        # Print the full request URL
        full_url = requests.Request('GET', url, params=params).prepare().url
        print(f"Full request URL: {full_url}")
        
        response = requests.get(url, params=params, headers=headers, timeout=10)
        print(f"Response status: {response.status_code}")

        # Parse JSON response
        response_data = response.json()

        # Check if NewsAPI returned an error
        if response.status_code != 200:
            print(f"Response body: {response.text[:500]}")
            
            # NewsAPI error response format:
            # {"status": "error", "code": "parameterInvalid", "message": "..."}
            error_info = {
                "status": response_data.get("status", "error"),
                "code": response_data.get("code", "unknown"),
                "message": response_data.get("message", "An error occurred with the NewsAPI request"),
                "http_status": response.status_code
            }
            return None, error_info

        # Success - return data with no error
        return response_data, None
        
    except requests.exceptions.Timeout:
        return None, {
            "status": "error",
            "code": "timeout",
            "message": "Request to NewsAPI timed out",
            "http_status": 504
        }
    except requests.exceptions.RequestException as e:
        return None, {
            "status": "error",
            "code": "requestException",
            "message": f"Failed to connect to NewsAPI: {str(e)}",
            "http_status": 503
        }
    except ValueError:
        # JSON decode error
        return None, {
            "status": "error",
            "code": "invalidResponse",
            "message": "Invalid JSON response from NewsAPI",
            "http_status": 502
        }