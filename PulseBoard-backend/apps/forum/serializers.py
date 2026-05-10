# apps/forum/serializers.py

from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Tag, Post, Reply, UserReputation

class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Tag
        fields = ['id', 'name', 'slug']

class AuthorSerializer(serializers.ModelSerializer):
    reputation = serializers.IntegerField(
        source='reputation.points', default=0, read_only=True
    )
    class Meta:
        model  = User
        fields = ['id', 'username', 'reputation']

class ReplySerializer(serializers.ModelSerializer):
    author   = AuthorSerializer(read_only=True)
    children = serializers.SerializerMethodField()

    class Meta:
        model  = Reply
        fields = ['id', 'author', 'body', 'parent', 'is_accepted',
                  'vote_count', 'created_at', 'children']

    def get_children(self, obj):
        # Nested replies (one level deep to avoid N+1)
        return ReplySerializer(
            obj.children.all().select_related('author','author__reputation'),
            many=True, context=self.context
        ).data

class PostSerializer(serializers.ModelSerializer):
    author     = AuthorSerializer(read_only=True)
    tags       = TagSerializer(many=True, read_only=True)
    tag_slugs  = serializers.ListField(
        child=serializers.SlugField(), write_only=True, required=False
    )
    reply_count = serializers.IntegerField(source='replies.count', read_only=True)

    class Meta:
        model  = Post
        fields = ['id', 'author', 'title', 'body', 'tags', 'tag_slugs',
                  'status', 'views', 'vote_count', 'reply_count',
                  'created_at', 'updated_at']

    def create(self, validated_data):
        tag_slugs = validated_data.pop('tag_slugs', [])
        post = Post.objects.create(**validated_data)
        if tag_slugs:
            tags = Tag.objects.filter(slug__in=tag_slugs)
            post.tags.set(tags)
        return post