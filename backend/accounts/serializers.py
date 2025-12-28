from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(required=False, allow_blank=True)
    first_name = serializers.CharField(required=False, allow_blank=True, max_length=150)
    last_name = serializers.CharField(required=False, allow_blank=True, max_length=150)
    phone = serializers.CharField(required=False, allow_blank=True, max_length=20)
    
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'phone', 'is_staff')
        read_only_fields = ('id', 'username', 'is_staff')
    
    def validate_email(self, value):
        # Allow empty email, but if provided, it must be unique (excluding current user)
        if value and value.strip():
            user = self.instance
            if user and User.objects.filter(email=value).exclude(pk=user.pk).exists():
                raise serializers.ValidationError("A user with this email already exists.")
        return value


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password2', 'first_name', 'last_name', 'phone')

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        return user


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    username = serializers.CharField(required=False, allow_blank=True)
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Make username field not required so we can accept email too
        self.fields['username'].required = False
        self.fields['username'].allow_blank = True
    
    def validate(self, attrs):
        username_or_email = attrs.get('username', '').strip() if attrs.get('username') else ''
        password = attrs.get('password')
        
        if not username_or_email:
            raise serializers.ValidationError({"username": ["Username or email is required."]})
        
        if not password:
            raise serializers.ValidationError({"password": ["Password is required."]})
        
        # Try to find user by username first, then by email
        user = None
        try:
            user = User.objects.get(username=username_or_email)
        except User.DoesNotExist:
            try:
                user = User.objects.get(email=username_or_email)
            except User.DoesNotExist:
                raise serializers.ValidationError({"username": ["No active account found with the given credentials."]})
            except User.MultipleObjectsReturned:
                raise serializers.ValidationError({"username": ["Multiple accounts found with this email. Please contact support."]})
        
        if not user.check_password(password):
            raise serializers.ValidationError({"password": ["Invalid password."]})
        
        if not user.is_active:
            raise serializers.ValidationError({"username": ["User account is disabled."]})
        
        # Set the username in attrs so the parent class can use it
        attrs['username'] = user.username
        
        # Call parent validate to generate tokens properly
        return super().validate(attrs)
    
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['is_staff'] = user.is_staff
        return token

