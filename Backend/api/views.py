from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.core.mail import send_mail
from django.conf import settings
from .models import Income, Expense, SavingsGoal, BudgetLimit, OTPCode, UserProfile
from .serializers import (
    RegisterSerializer, IncomeSerializer,
    ExpenseSerializer, SavingsGoalSerializer, BudgetLimitSerializer,
)
from django.db.models import Sum
import random
import string
from datetime import timedelta
from django.utils import timezone


def get_tokens(user):
    refresh = RefreshToken.for_user(user)
    return {'refresh': str(refresh), 'access': str(refresh.access_token)}


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    s = RegisterSerializer(data=request.data)
    if s.is_valid():
        user = s.save()
        tokens = get_tokens(user)
        return Response({
            'user': {'id': user.id, 'username': user.username, 'email': user.email},
            'access': tokens['access'], 'refresh': tokens['refresh'],
        }, status=status.HTTP_201_CREATED)
    return Response(s.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(username=username, password=password)
    if not user:
        return Response({'error': 'Invalid username or password.'}, status=status.HTTP_401_UNAUTHORIZED)
    tokens = get_tokens(user)
    profile, _ = UserProfile.objects.get_or_create(user=user) 
    return Response({
        'user': {'id': user.id,
                  'username': user.username,
                  'email': user.email},
                  'profile_picture': profile.profile_picture, 
        'access': tokens['access'], 'refresh': tokens['refresh'],
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def forgot_password_view(request):
    email = request.data.get('email', '').strip()
    if not email:
        return Response({'error': 'Email is required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.filter(email=email).first()
    if not user:
        return Response({'message': 'If this email is registered, an OTP has been sent.'})

    otp_code = ''.join(random.choices(string.digits, k=6))
    OTPCode.objects.filter(user=user).delete()
    OTPCode.objects.create(
        user=user,
        code=otp_code,
        expires_at=timezone.now() + timedelta(minutes=10)
    )

    try:
        send_mail(
            subject='CentSible — Password Reset OTP',
            message=f'''Hello {user.username},

Your OTP code for resetting your CentSible password is:

{otp_code}

This code expires in 10 minutes. Do not share it with anyone.

If you did not request a password reset, please ignore this email.

— CentSible Team
Western Mindanao State University''',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
            fail_silently=False,
        )
    except Exception as e:
        if settings.DEBUG:
            print(f'Email sending error (development mode): {str(e)}')
        else:
            return Response({'error': 'Failed to send OTP. Please try again.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    return Response({'message': 'If this email is registered, an OTP has been sent.'})


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_otp_view(request):
    email = request.data.get('email', '').strip()
    code = request.data.get('code', '').strip()
    if not email or not code:
        return Response({'error': 'Email and OTP are required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.filter(email=email).first()
    if not user:
        return Response({'error': 'Invalid email.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        otp = OTPCode.objects.get(user=user, code=code)
    except OTPCode.DoesNotExist:
        return Response({'error': 'Invalid OTP code.'}, status=status.HTTP_400_BAD_REQUEST)

    if timezone.now() > otp.expires_at:
        otp.delete()
        return Response({'error': 'OTP expired. Please request a new one.'}, status=status.HTTP_400_BAD_REQUEST)

    otp.verified = True
    otp.save()
    return Response({'message': 'OTP verified successfully.'})


@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password_view(request):
    email = request.data.get('email', '').strip()
    code = request.data.get('code', '').strip()
    new_password = request.data.get('new_password', '').strip()

    if not email or not code or not new_password:
        return Response({'error': 'Email, OTP, and new password are required.'}, status=status.HTTP_400_BAD_REQUEST)
    if len(new_password) < 6:
        return Response({'error': 'Password must be at least 6 characters.'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.filter(email=email).first()
    if not user:
        return Response({'error': 'Invalid email.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        otp = OTPCode.objects.get(user=user, code=code, verified=True)
    except OTPCode.DoesNotExist:
        return Response({'error': 'OTP not verified.'}, status=status.HTTP_400_BAD_REQUEST)

    if timezone.now() > otp.expires_at:
        otp.delete()
        return Response({'error': 'OTP expired. Please request a new one.'}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new_password)
    user.save()
    otp.delete()
    return Response({'message': 'Password reset successfully. You can now login.'})


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def income_list(request):
    if request.method == 'GET':
        data = Income.objects.filter(user=request.user).order_by('-date')
        return Response(IncomeSerializer(data, many=True).data)
    s = IncomeSerializer(data=request.data)
    if s.is_valid():
        s.save(user=request.user)
        return Response(s.data, status=status.HTTP_201_CREATED)
    return Response(s.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def income_detail(request, pk):
    try:
        income = Income.objects.get(pk=pk, user=request.user)
    except Income.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    income.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def expense_list(request):
    if request.method == 'GET':
        data = Expense.objects.filter(user=request.user).order_by('-date')
        return Response(ExpenseSerializer(data, many=True).data)
    s = ExpenseSerializer(data=request.data)
    if s.is_valid():
        s.save(user=request.user)
        return Response(s.data, status=status.HTTP_201_CREATED)
    return Response(s.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def expense_detail(request, pk):
    try:
        expense = Expense.objects.get(pk=pk, user=request.user)
    except Expense.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    expense.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def goal_list(request):
    if request.method == 'GET':
        data = SavingsGoal.objects.filter(user=request.user)
        return Response(SavingsGoalSerializer(data, many=True).data)
    s = SavingsGoalSerializer(data=request.data)
    if s.is_valid():
        s.save(user=request.user)
        return Response(s.data, status=status.HTTP_201_CREATED)
    return Response(s.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def goal_detail(request, pk):
    try:
        goal = SavingsGoal.objects.get(pk=pk, user=request.user)
    except SavingsGoal.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    s = SavingsGoalSerializer(goal, data=request.data, partial=True)
    if s.is_valid():
        s.save()
        return Response(s.data)
    return Response(s.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def budget_limit(request):
    if request.method == 'GET':
        obj = BudgetLimit.objects.filter(user=request.user).last()
        if obj:
            return Response(BudgetLimitSerializer(obj).data)
        return Response({'limit': 0})
    BudgetLimit.objects.filter(user=request.user).delete()
    s = BudgetLimitSerializer(data=request.data)
    if s.is_valid():
        s.save(user=request.user)
        return Response(s.data, status=status.HTTP_201_CREATED)
    return Response(s.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def perform_rollover(request):
    goal_id = request.data.get('goal_id')
    try:
        goal = SavingsGoal.objects.get(pk=goal_id, user=request.user)
    except SavingsGoal.DoesNotExist:
        return Response({'error': 'Goal not found'}, status=status.HTTP_404_NOT_FOUND)

    total_income = Income.objects.filter(user=request.user).aggregate(Sum('amount'))['amount__sum'] or 0
    total_expenses = Expense.objects.filter(user=request.user).aggregate(Sum('amount'))['amount__sum'] or 0
    balance = float(total_income - total_expenses)

    if balance <= 0:
        return Response({'error': 'No balance to rollover'}, status=status.HTTP_400_BAD_REQUEST)

    goal.saved_amount = float(goal.saved_amount) + balance
    goal.save()

    Income.objects.filter(user=request.user).delete()
    Expense.objects.filter(user=request.user).delete()

    limit = BudgetLimit.objects.filter(user=request.user).last()
    if limit:
        limit.last_rollover_at = timezone.now()
        limit.save()

    return Response({'message': f'Successfully rolled over ₱{balance:.2f} to {goal.title}!'})


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def profile_view(request):
    user = request.user
    profile, _ = UserProfile.objects.get_or_create(user=user)

    if request.method == 'GET':
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'profile_picture': profile.profile_picture,
        })

    # PATCH
    username = request.data.get('username', '').strip()
    email = request.data.get('email', '').strip()
    profile_picture = request.data.get('profile_picture', None)

    if username and username != user.username:
        if User.objects.filter(username=username).exists():
            return Response({'error': 'Username already taken.'}, status=status.HTTP_400_BAD_REQUEST)
        user.username = username
    
    if email and email != user.email:
        if User.objects.filter(email=email).exists():
            return Response({'error': 'Email already registered.'}, status=status.HTTP_400_BAD_REQUEST)
        user.email = email
    
    user.save()

    if profile_picture is not None:
        profile.profile_picture = profile_picture
        profile.save()

    return Response({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'profile_picture': profile.profile_picture,
    })