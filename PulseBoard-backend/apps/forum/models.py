# apps/forum/models.py

from django.db import models
from django.contrib.auth.models import User

class Tag(models.Model):
    name = models.CharField(max_length=32, unique=True)   # 'bitcoin', 'defi', 'whale'
    slug = models.SlugField(max_length=32, unique=True)
    description = models.TextField(blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
    
class Post(models.Model):
    STATUS = [('open','Open'),('closed','Closed'),('pinned','Pinned')]

    author    = models.ForeignKey(User, on_delete=models.CASCADE, related_name='posts')
    title     = models.CharField(max_length=300)
    body      = models.TextField()
    tags      = models.ManyToManyField(Tag, blank=True, related_name='posts')
    status    = models.CharField(max_length=10, choices=STATUS, default='open')
    views     = models.PositiveIntegerField(default=0)
    vote_count = models.IntegerField(default=0)    # denormalised for fast sort
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=['-created_at'],  name='idx_post_created'),
            models.Index(fields=['-vote_count'],   name='idx_post_votes'),
        ]
        ordering = ['-created_at']

    def __str__(self):
        return self.title[:60]
    
class Reply(models.Model):
    post      = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='replies')
    parent    = models.ForeignKey('self', on_delete=models.CASCADE,
                                   null=True, blank=True, related_name='children')
    # ↑ self-referential FK enables threaded replies (reply to a reply)
    author    = models.ForeignKey(User, on_delete=models.CASCADE, related_name='replies')
    body      = models.TextField()
    is_accepted = models.BooleanField(default=False)
    # ↑ post author can mark one reply as the accepted answer (Stack Overflow style)
    vote_count  = models.IntegerField(default=0)
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['post', '-created_at'], name='idx_reply_post_time'),
        ]
        ordering = ['created_at']

    def __str__(self):
        return f"Reply by {self.author.username} on '{self.post.title[:30]}'"
    

class Vote(models.Model):
    DIRECTION = [(1,'Upvote'),(-1,'Downvote')]

    user       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='votes')
    post       = models.ForeignKey(Post, on_delete=models.SET_NULL,
                                    null=True, blank=True, related_name='votes')
    reply      = models.ForeignKey(Reply, on_delete=models.SET_NULL,
                                    null=True, blank=True, related_name='votes')
    direction  = models.SmallIntegerField(choices=DIRECTION)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        # One vote per user per post/reply — enforced at DB level
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'post'],
                condition=models.Q(post__isnull=False),
                name='uq_vote_user_post'
            ),
            models.UniqueConstraint(
                fields=['user', 'reply'],
                condition=models.Q(reply__isnull=False),
                name='uq_vote_user_reply'
            ),
        ]

class UserReputation(models.Model):
    """
    Tracks reputation points per user.
    Points awarded by Django signals when votes occur.
    Upvote on post     → +10 to post author
    Upvote on reply    → +10 to reply author
    Accepted answer    → +15 to reply author
    Downvote received  → -2 to content author
    """
    user        = models.OneToOneField(User, on_delete=models.CASCADE,
                                        related_name='reputation')
    points      = models.IntegerField(default=0)
    updated_at  = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username}: {self.points} pts"
    

