from rest_framework import serializers

class ArticleSerializer(serializers.Serializer):
    title = serializers.CharField()
    source = serializers.DictField()
    description = serializers.CharField(allow_blank=True, allow_null=True)
    publishedAt = serializers.DateTimeField()
    url = serializers.URLField()
