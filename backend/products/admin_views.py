from rest_framework import viewsets
from rest_framework.permissions import IsAdminUser
from .models import Product, ProductImage, Category, Material, Color, StoreSettings
from .serializers import (
    ProductSerializer, ProductImageSerializer, CategorySerializer,
    MaterialSerializer, ColorSerializer, StoreSettingsSerializer
)
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
from orders.models import OrderItem


class AdminProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().select_related('category').prefetch_related('images')
    serializer_class = ProductSerializer
    permission_classes = [IsAdminUser]
    lookup_field = 'pk'

    def destroy(self, request, *args, **kwargs):
        product = self.get_object()
        
        # Check if product has been ordered
        order_items_count = OrderItem.objects.filter(product=product).count()
        if order_items_count > 0:
            return Response(
                {
                    "message": f"Cannot delete product '{product.name}'. It has been ordered {order_items_count} time(s). You can deactivate it instead by setting 'is_active' to False.",
                    "detail": f"Product is referenced by {order_items_count} order item(s)."
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # If no orders, proceed with deletion
        try:
            return super().destroy(request, *args, **kwargs)
        except Exception as e:
            return Response(
                {
                    "message": f"Failed to delete product: {str(e)}",
                    "detail": str(e)
                },
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def upload_image(self, request, pk=None):
        product = self.get_object()
        serializer = ProductImageSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save(product=product)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['delete'], url_path='delete_image', permission_classes=[IsAdminUser])
    def delete_image(self, request, pk=None):
        product = self.get_object()
        image_id = request.query_params.get('image_id') or request.data.get('image_id')
        
        if not image_id:
            return Response(
                {'error': 'image_id parameter is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            image_id_int = int(image_id)
            image = ProductImage.objects.get(id=image_id_int, product=product)
            image.delete()
            return Response({'message': 'Image deleted successfully'}, status=status.HTTP_200_OK)
        except (ProductImage.DoesNotExist, ValueError):
            return Response(
                {'error': 'Image not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': f'Failed to delete image: {str(e)}'}, 
                status=status.HTTP_400_BAD_REQUEST
            )


class AdminCategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminUser]


class AdminMaterialViewSet(viewsets.ModelViewSet):
    queryset = Material.objects.all()
    serializer_class = MaterialSerializer
    permission_classes = [IsAdminUser]


class AdminColorViewSet(viewsets.ModelViewSet):
    queryset = Color.objects.all()
    serializer_class = ColorSerializer
    permission_classes = [IsAdminUser]


class AdminStoreSettingsViewSet(viewsets.ModelViewSet):
    queryset = StoreSettings.objects.all()
    serializer_class = StoreSettingsSerializer
    permission_classes = [IsAdminUser]
    
    def get_object(self):
        # Always return the singleton instance
        return StoreSettings.get_settings()
    
    def list(self, request, *args, **kwargs):
        # Return the singleton as a list with one item
        instance = StoreSettings.get_settings()
        serializer = self.get_serializer(instance)
        return Response([serializer.data])
    
    def create(self, request, *args, **kwargs):
        # Update existing instance instead of creating new
        instance = StoreSettings.get_settings()
        serializer = self.get_serializer(instance, data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    def update(self, request, *args, **kwargs):
        # Update the singleton instance
        instance = StoreSettings.get_settings()
        serializer = self.get_serializer(instance, data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
    
    def partial_update(self, request, *args, **kwargs):
        # Partial update the singleton instance
        instance = StoreSettings.get_settings()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

