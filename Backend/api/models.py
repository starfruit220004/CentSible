from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class Income(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    source = models.CharField(max_length=255)
    date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.source} - {self.amount}"


class Expense(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.CharField(max_length=255)
    category = models.CharField(max_length=100)
    date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.description} - {self.amount}"


class SavingsGoal(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True)
    title = models.CharField(max_length=255)
    target_amount = models.DecimalField(max_digits=10, decimal_places=2)
    saved_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    def __str__(self):
        return self.title


class BudgetLimit(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, null=True)
    limit = models.DecimalField(max_digits=10, decimal_places=2)

    RESET_FREQUENCIES = [
        ('weekly', 'Weekly'),
        ('monthly', 'Monthly'),
        ('yearly', 'Yearly'),
        ('specific', 'Specific'),
    ]
    reset_frequency = models.CharField(max_length=10, choices=RESET_FREQUENCIES, default='weekly')
    reset_day = models.IntegerField(default=0)
    reset_month = models.IntegerField(default=1)
    reset_date = models.DateField(null=True, blank=True)
    last_rollover_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Budget: {self.limit} ({self.reset_frequency})"


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    profile_picture = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"Profile: {self.user.username}"


class OTPCode(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    code = models.CharField(max_length=6)
    expires_at = models.DateTimeField()
    verified = models.BooleanField(default=False)

    def __str__(self):
        return f"OTP for {self.user.username}"