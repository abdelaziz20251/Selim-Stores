from rest_framework import serializers
from .models import Product, ProductImage, Category, Review, Material, Color, StoreSettings


class ProductImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = ('id', 'image', 'image_url', 'alt_text', 'is_primary')

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image and hasattr(obj.image, 'url'):
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return None


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'description', 'created_at')
        read_only_fields = ('slug', 'created_at')


class MaterialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Material
        fields = ('id', 'name', 'slug', 'description', 'created_at')
        read_only_fields = ('slug', 'created_at')


class ColorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Color
        fields = ('id', 'name', 'slug', 'hex_code', 'created_at')
        read_only_fields = ('slug', 'created_at')


class StoreSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = StoreSettings
        fields = ('id', 'shipping_fee', 'tax_rate', 'updated_at')
        read_only_fields = ('id', 'updated_at')


class ProductSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        source='category',
        write_only=True,
        required=False,
        allow_null=True
    )
    material_obj = MaterialSerializer(source='material', read_only=True)
    material_id = serializers.PrimaryKeyRelatedField(
        queryset=Material.objects.all(),
        source='material',
        write_only=True,
        required=False,
        allow_null=True
    )
    color_obj = ColorSerializer(source='color', read_only=True)
    color_id = serializers.PrimaryKeyRelatedField(
        queryset=Color.objects.all(),
        source='color',
        write_only=True,
        required=False,
        allow_null=True
    )
    current_price = serializers.ReadOnlyField()
    is_on_sale = serializers.ReadOnlyField()
    primary_image = serializers.SerializerMethodField()
    # Legacy fields for backward compatibility
    material = serializers.CharField(source='material.name', read_only=True, allow_null=True)
    color = serializers.CharField(source='color.name', read_only=True, allow_null=True)

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'slug', 'description', 'price', 'sale_price',
            'current_price', 'is_on_sale', 'category', 'category_id',
            'material', 'material_obj', 'material_id', 'color', 'color_obj', 'color_id',
            'stock_quantity', 'is_active', 'is_featured',
            'created_at', 'updated_at', 'images', 'primary_image'
        )
        read_only_fields = ('slug', 'created_at', 'updated_at')

    def get_primary_image(self, obj):
        primary = obj.images.filter(is_primary=True).first()
        if primary:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(primary.image.url)
            return primary.image.url
        first_image = obj.images.first()
        if first_image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(first_image.image.url)
            return first_image.image.url
        return None


class ReviewSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_slug = serializers.CharField(source='product.slug', read_only=True)
    
    class Meta:
        model = Review
        fields = ('id', 'product', 'product_name', 'product_slug', 'user', 'user_id', 'username', 
                  'rating', 'comment', 'created_at', 'updated_at')
        read_only_fields = ('user', 'created_at', 'updated_at')
    
    def create(self, validated_data):
        # Set the user from the request
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class ReviewCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ('product', 'rating', 'comment')
    
    def create(self, validated_data):
        # Set the user from the request
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class ProductListSerializer(serializers.ModelSerializer):
    primary_image = serializers.SerializerMethodField()
    current_price = serializers.ReadOnlyField()
    is_on_sale = serializers.ReadOnlyField()
    category_name = serializers.CharField(source='category.name', read_only=True)
    material = serializers.CharField(source='material.name', read_only=True, allow_null=True)
    color = serializers.CharField(source='color.name', read_only=True, allow_null=True)

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'slug', 'price', 'sale_price', 'current_price',
            'is_on_sale', 'category_name', 'material', 'color',
            'stock_quantity', 'is_featured', 'primary_image'
        )

    def get_primary_image(self, obj):
        primary = obj.images.filter(is_primary=True).first()
        if primary:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(primary.image.url)
            return primary.image.url
        first_image = obj.images.first()
        if first_image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(first_image.image.url)
            return first_image.image.url
        return None


class ReviewSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_slug = serializers.CharField(source='product.slug', read_only=True)
    
    class Meta:
        model = Review
        fields = ('id', 'product', 'product_name', 'product_slug', 'user', 'user_id', 'username', 
                  'rating', 'comment', 'created_at', 'updated_at')
        read_only_fields = ('user', 'created_at', 'updated_at')
    
    def create(self, validated_data):
        # Set the user from the request
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class ReviewCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ('product', 'rating', 'comment')
    
    def create(self, validated_data):
        # Set the user from the request
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)

