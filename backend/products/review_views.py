from rest_framework import viewsets, status, serializers
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from rest_framework.response import Response
from .models import Review, Product
from .serializers import ReviewSerializer, ReviewCreateSerializer


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all().select_related('user', 'product')
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ReviewCreateSerializer
        return ReviewSerializer
    
    def get_queryset(self):
        # Users can only see their own reviews, admins can see all
        if self.request.user.is_staff:
            return Review.objects.all().select_related('user', 'product')
        return Review.objects.filter(user=self.request.user).select_related('user', 'product')
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            # Allow anyone to view reviews (for product pages)
            return [AllowAny()]
        elif self.action == 'create':
            # Only authenticated users can create reviews
            return [IsAuthenticated()]
        elif self.action in ['update', 'partial_update', 'destroy']:
            # Users can update/delete their own reviews, admins can do anything
            return [IsAuthenticated()]
        return super().get_permissions()
    
    def perform_create(self, serializer):
        # Check if user already reviewed this product
        product_id = serializer.validated_data['product'].id
        existing_review = Review.objects.filter(
            product_id=product_id,
            user=self.request.user
        ).first()
        
        if existing_review:
            raise serializers.ValidationError({
                'product': ['You have already reviewed this product. You can update your existing review instead.']
            })
        
        serializer.save(user=self.request.user)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAdminUser])
    def all(self, request):
        """Admin endpoint to get all reviews with product information"""
        reviews = Review.objects.all().select_related('user', 'product').order_by('-created_at')
        serializer = self.get_serializer(reviews, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[AllowAny])
    def by_product(self, request):
        """Get all reviews for a specific product"""
        product_id = request.query_params.get('product_id')
        if not product_id:
            return Response(
                {'error': 'product_id parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response(
                {'error': 'Product not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        reviews = Review.objects.filter(product=product).select_related('user').order_by('-created_at')
        serializer = self.get_serializer(reviews, many=True)
        return Response(serializer.data)

