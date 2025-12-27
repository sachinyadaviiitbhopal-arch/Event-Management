from rest_framework import status, views, permissions
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .serializers import SignupSerializer, OTPSerializer, LoginSerializer, UserSerializer
from .models import OTP, Profile

class SignupView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            # Generate OTP
            otp_instance = OTP.objects.create(user=user)
            # In a real app, send email here. For now, we assume it's logged or developer checks DB/Console.
            print(f"OTP generated for {user.email}: {otp_instance.code}")
            return Response({"message": "User created. Please check email for OTP."}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class VerifyEmailView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = OTPSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            otp_code = serializer.validated_data['otp']
            
            try:
                # Get the latest valid OTP for the user
                otp = OTP.objects.filter(user__email=email, code=otp_code, is_used=False).latest('created_at')
                if otp.is_valid():
                    otp.is_used = True
                    otp.save()
                    
                    user = otp.user
                    profile = user.profile
                    profile.is_verified = True
                    profile.save()
                    
                    return Response({"message": "Email verified successfully. You can now login."}, status=status.HTTP_200_OK)
                else:
                    return Response({"error": "OTP is expired or invalid"}, status=status.HTTP_400_BAD_REQUEST)
            except OTP.DoesNotExist:
                return Response({"error": "Invalid OTP or Email"}, status=status.HTTP_400_BAD_REQUEST) # Or simple Invalid OTP
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            password = serializer.validated_data['password']
            
            user = authenticate(request, email=email, password=password)
            
            if user:
                if not hasattr(user, 'profile'):
                     return Response({"error": "User validation error"}, status=status.HTTP_400_BAD_REQUEST)
                
                if not user.profile.is_verified:
                    return Response({"error": "Email is not verified. Please verify OTP."}, status=status.HTTP_403_FORBIDDEN)
                
                refresh = RefreshToken.for_user(user)
                # Add role to token claims if needed, or just return it
                return Response({
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                    'role': user.profile.role
                })
            else:
                return Response({"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
