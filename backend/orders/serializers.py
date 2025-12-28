from rest_framework import serializers
from .models import Order, OrderItem
from products.serializers import ProductListSerializer


class OrderItemSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    product_id = serializers.IntegerField(source='product.id', read_only=True)
    subtotal = serializers.ReadOnlyField()

    class Meta:
        model = OrderItem
        fields = ('id', 'product', 'product_id', 'quantity', 'unit_price', 'subtotal')


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = Order
        fields = (
            'id', 'user', 'user_email', 'status', 'total_amount',
            'full_name', 'phone', 'city', 'address_line1', 'address_line2',
            'created_at', 'updated_at', 'items'
        )
        read_only_fields = ('user', 'status', 'created_at', 'updated_at')


class OrderCreateSerializer(serializers.Serializer):
    items = serializers.ListField(
        child=serializers.DictField(),
        min_length=1
    )
    full_name = serializers.CharField(max_length=200)
    phone = serializers.CharField(max_length=20)
    city = serializers.CharField(max_length=100)
    address_line1 = serializers.CharField(max_length=200)
    address_line2 = serializers.CharField(max_length=200, required=False, allow_blank=True)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("Order must contain at least one item.")
        for item in value:
            if 'product_id' not in item or 'quantity' not in item:
                raise serializers.ValidationError("Each item must have product_id and quantity.")
            if item['quantity'] <= 0:
                raise serializers.ValidationError("Quantity must be greater than 0.")
        return value

    def create(self, validated_data):
        from products.models import Product
        
        user = self.context['request'].user
        items_data = validated_data.pop('items')
        
        total_amount = 0
        order_items = []
        
        for item_data in items_data:
            product = Product.objects.get(id=item_data['product_id'])
            quantity = item_data['quantity']
            
            if product.stock_quantity < quantity:
                raise serializers.ValidationError(
                    f"Insufficient stock for {product.name}. Available: {product.stock_quantity}"
                )
            
            unit_price = product.current_price
            total_amount += unit_price * quantity
            
            order_items.append({
                'product': product,
                'quantity': quantity,
                'unit_price': unit_price
            })
        
        order = Order.objects.create(user=user, total_amount=total_amount, **validated_data)
        
        for item_data in order_items:
            OrderItem.objects.create(order=order, **item_data)
            item_data['product'].stock_quantity -= item_data['quantity']
            item_data['product'].save()
        
        return order


class OrderStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ('status',)

