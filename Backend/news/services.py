import requests
from django.conf import settings

def fetch_articles(params):
    headers = {
        "X-Api-Key": settings.NEWSAPI_KEY
    }
    
    # Print the full request URL
    full_url = requests.Request('GET', settings.NEWS_API_URL, params=params).prepare().url
    print(f"Full request URL: {full_url}")
    
    response = requests.get(settings.NEWS_API_URL, params=params, headers=headers, timeout=10)
    print(f"Response status: {response.status_code}")

    if response.status_code != 200:
        print(f"Response body: {response.text[:500]}")
        return {"articles": []}

    return response.json()
