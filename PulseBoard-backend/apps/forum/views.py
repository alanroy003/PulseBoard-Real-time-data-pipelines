# apps/forum/views.py

from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Tag, Post, Reply, Vote
from .serializers import TagSerializer, PostSerializer, ReplySerializer

class TagViewSet(viewsets.ReadOnlyModelViewSet):
    queryset         = Tag.objects.all()
    serializer_class = TagSerializer

class PostViewSet(viewsets.ModelViewSet):
    serializer_class   = PostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        qs   = Post.objects.select_related('author','author__reputation').prefetch_related('tags')
        tag  = self.request.query_params.get('tag')
        sort = self.request.query_params.get('sort', '-created_at')   # or '-vote_count'
        if tag: qs = qs.filter(tags__slug=tag)
        return qs.order_by(sort)

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    def retrieve(self, request, *args, **kwargs):
        # Increment view count on each retrieval
        post = self.get_object()
        Post.objects.filter(pk=post.pk).update(views=models.F('views') + 1)
        return super().retrieve(request, *args, **kwargs)

    @action(detail=True, methods=['post'],
            permission_classes=[permissions.IsAuthenticated])
    def vote(self, request, pk=None):
        post      = self.get_object()
        direction = int(request.data.get('direction', 1))
        if direction not in (1, -1):
            return Response({'error': 'direction must be 1 or -1'},
                            status=status.HTTP_400_BAD_REQUEST)
        Vote.objects.update_or_create(
            user=request.user, post=post,
            defaults={'direction': direction}
        )
        return Response({'status': 'ok'})

class ReplyViewSet(viewsets.ModelViewSet):
    serializer_class   = ReplySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return (Reply.objects
                .filter(post_id=self.kwargs['post_pk'], parent__isnull=True)
                .select_related('author','author__reputation')
                .prefetch_related('children','children__author',
                                  'children__author__reputation'))

    def perform_create(self, serializer):
        post = get_object_or_404(Post, pk=self.kwargs['post_pk'])
        serializer.save(author=self.request.user, post=post)

    @action(detail=True, methods=['post'],
            permission_classes=[permissions.IsAuthenticated])
    def accept(self, request, post_pk=None, pk=None):
        reply = self.get_object()
        if reply.post.author != request.user:
            return Response({'error': 'Only post author can accept answers'},
                            status=status.HTTP_403_FORBIDDEN)
        Reply.objects.filter(post=reply.post).update(is_accepted=False)
        reply.is_accepted = True
        reply.save()
        return Response({'status': 'accepted'})

    @action(detail=True, methods=['post'],
            permission_classes=[permissions.IsAuthenticated])
    def vote(self, request, post_pk=None, pk=None):
        reply     = self.get_object()
        direction = int(request.data.get('direction', 1))
        Vote.objects.update_or_create(
            user=request.user, reply=reply,
            defaults={'direction': direction}
        )
        return Response({'status': 'ok'})