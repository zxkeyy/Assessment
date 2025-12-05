import requests
from django.conf import settings

def fetch_articles(params):
    headers = {
        "X-Api-Key": settings.NEWSAPI_KEY
    }
    response = requests.get(settings.NEWS_API_URL, params=params, headers=headers, timeout=10)

    if response.status_code != 200:
        return {"articles": []}

    return response.json()
