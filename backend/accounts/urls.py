from django.urls import path
from .views import RegisterView, CustomTokenObtainPairView, me

urlpatterns = [
    path('register', RegisterView.as_view(), name='register'),
    path('login', CustomTokenObtainPairView.as_view(), name='login'),
    path('me', me, name='me'),
]

