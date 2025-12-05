import requests
from django.conf import settings

def fetch_articles(params, endpoint="everything"):
    """
    Fetch articles from NewsAPI.
    
    Args:
        params: Query parameters for the API
        endpoint: Either 'everything' or 'top-headlines'
    """
    headers = {
        "X-Api-Key": settings.NEWSAPI_KEY
    }
    
    url = f"{settings.NEWS_API_URL}/{endpoint}"
    
    # Print the full request URL
    full_url = requests.Request('GET', url, params=params).prepare().url
    print(f"Full request URL: {full_url}")
    
    response = requests.get(url, params=params, headers=headers, timeout=10)
    print(f"Response status: {response.status_code}")

    if response.status_code != 200:
        print(f"Response body: {response.text[:500]}")
        return {"articles": []}

    return response.json()
