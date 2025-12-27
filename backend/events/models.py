from django.db import models
from django.contrib.auth.models import User

class Event(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    language = models.CharField(max_length=50)
    location = models.CharField(max_length=200)
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField()
    capacity = models.PositiveIntegerField(null=True, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_events')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

class Enrollment(models.Model):
    STATUS_CHOICES = (
        ('ENROLLED', 'Enrolled'),
        ('CANCELED', 'Canceled'),
    )
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='enrollments')
    seeker = models.ForeignKey(User, on_delete=models.CASCADE, related_name='enrollments')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ENROLLED')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('event', 'seeker') # Logic for 'active' might need custom validation, but unique pair is good start.
        # Requirement: "cannot enroll the same seeker twice in the same event (active)"
        # If I cancel, I might want to re-enroll?
        # If I use unique_together, I can't have a CANCELED record and an ENROLLED record?
        # Actually, usually one enrollment record per user-event pair is sufficient, and we verify status.
        # Or we allow multiple if previous is canceled?
        # For simplicity, I'll enforce unique_together and just update status if re-enrolling.
