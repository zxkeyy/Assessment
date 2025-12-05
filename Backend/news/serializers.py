from rest_framework import serializers

class ArticleSerializer(serializers.Serializer):
    title = serializers.CharField()
    description = serializers.CharField(allow_blank=True, allow_null=True)
    content = serializers.CharField(allow_blank=True, allow_null=True)
    url = serializers.URLField()
    urlToImage = serializers.URLField(allow_blank=True, allow_null=True)
    author = serializers.CharField(allow_blank=True, allow_null=True)
    source = serializers.DictField()
    publishedAt = serializers.DateTimeField()
