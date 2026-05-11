from django.contrib import admin
from .models import Income, Expense, SavingsGoal, BudgetLimit, UserProfile, OTPCode

admin.site.register(Income)
admin.site.register(Expense)
admin.site.register(SavingsGoal)
admin.site.register(BudgetLimit)
admin.site.register(UserProfile)
admin.site.register(OTPCode)
