from rest_framework import serializers
import random
from django.contrib.auth.models import User
from .models import Profile, OTP

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'first_name', 'last_name')

class SignupSerializer(serializers.ModelSerializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=Profile.ROLE_CHOICES)

    class Meta:
        model = User
        fields = ('email', 'password', 'role')

    def create(self, validated_data):
        email = validated_data['email']
        password = validated_data['password']
        role = validated_data.pop('role')

        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError({'email': "Email already registered"})

        # Generate unique username
        username = f"{email.split('@')[0]}_{random.randint(1000, 9999)}"
        while User.objects.filter(username=username).exists():
            username = f"{email.split('@')[0]}_{random.randint(1000, 9999)}"

        user = User.objects.create_user(username=username, email=email, password=password)
        Profile.objects.create(user=user, role=role)
        
        # Determine if we generate OTP here or in View. 
        # Requirement says: POST /auth/signup -> create unverified user, send OTP.
        # We will handle OTP creation in View or Signal.
        
        return user

import random
class OTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
