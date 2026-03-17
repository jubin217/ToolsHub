from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    PLAN_CHOICES = [
        ('free', 'Free'),
        ('premium', 'Premium'),
    ]

    email = models.EmailField(unique=True)
    plan = models.CharField(
        max_length=10, choices=PLAN_CHOICES, default='free')
    monthly_usage = models.IntegerField(default=0)
    usage_limit = models.IntegerField(default=50)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def can_use_feature(self, feature_cost=1):
        return self.monthly_usage + feature_cost <= self.usage_limit

    def increment_usage(self, amount=1):
        self.monthly_usage += amount
        self.save()

    def __str__(self):
        return self.email
