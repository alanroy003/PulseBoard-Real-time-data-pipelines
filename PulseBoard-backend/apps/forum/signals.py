# apps/forum/signals.py

from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Vote, Reply, UserReputation

def _get_or_create_rep(user):
    rep, _ = UserReputation.objects.get_or_create(user=user)
    return rep

@receiver(post_save, sender=Vote)
def handle_vote(sender, instance, created, **kwargs):
    if not created:
        return
    # Award/deduct points from the content's author
    if instance.post:
        author = instance.post.author
        delta  = 10 if instance.direction == 1 else -2
        # Update post vote_count (denormalised field)
        instance.post.__class__.objects.filter(pk=instance.post.pk).update(
            vote_count=models.F('vote_count') + instance.direction
        )
    elif instance.reply:
        author = instance.reply.author
        delta  = 10 if instance.direction == 1 else -2
        instance.reply.__class__.objects.filter(pk=instance.reply.pk).update(
            vote_count=models.F('vote_count') + instance.direction
        )
    else:
        return
    rep = _get_or_create_rep(author)
    UserReputation.objects.filter(pk=rep.pk).update(
        points=models.F('points') + delta
    )

@receiver(post_save, sender=Reply)
def handle_accepted_answer(sender, instance, **kwargs):
    if instance.is_accepted:
        rep = _get_or_create_rep(instance.author)
        # Only award +15 once — check if points already added via a flag
        UserReputation.objects.filter(pk=rep.pk).update(
            points=models.F('points') + 15
        )