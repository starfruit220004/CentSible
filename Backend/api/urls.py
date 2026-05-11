from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.register_view),
    path('auth/login/', views.login_view),
    path('auth/forgot-password/', views.forgot_password_view),
    path('auth/verify-otp/', views.verify_otp_view),
    path('auth/reset-password/', views.reset_password_view),
    path('auth/profile/', views.profile_view),

    # Income
    path('incomes/', views.income_list),
    path('incomes/<int:pk>/', views.income_detail),

    # Expense
    path('expenses/', views.expense_list),
    path('expenses/<int:pk>/', views.expense_detail),

    # Savings Goals
    path('goals/', views.goal_list),
    path('goals/<int:pk>/', views.goal_detail),

    # Budget Limit
    path('budget-limit/', views.budget_limit),
    path('budget/rollover/', views.perform_rollover),
]