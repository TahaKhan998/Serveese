from django.contrib.auth import get_user_model
from rest_framework import generics
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from drf_spectacular.utils import extend_schema
from .serializers import UserRegisterSerializer

User = get_user_model()

@extend_schema(
    description="Register new user",
    tags=['User Registration'],  
)
class CreateUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserRegisterSerializer
    permission_classes = [AllowAny]


@extend_schema(
    description="Obtain a new pair of JWT tokens (access and refresh).",
    tags=["JWT Authentication"],
)
class CustomTokenObtainPairView(TokenObtainPairView):
    pass


@extend_schema(
    description="Refresh the tokens (access and refresh) using a valid refresh token.",
    tags=["JWT Authentication"],
)
class CustomTokenRefreshView(TokenRefreshView):
    pass