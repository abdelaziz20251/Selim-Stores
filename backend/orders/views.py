from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from django.http import HttpResponse
from .models import Order
from .serializers import OrderSerializer, OrderCreateSerializer, OrderStatusUpdateSerializer
from .invoice import generate_invoice_pdf


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return Order.objects.all().prefetch_related('items__product', 'items__product__images')
        return Order.objects.filter(user=self.request.user).prefetch_related('items__product', 'items__product__images')

    def get_serializer_class(self):
        if self.action == 'create':
            return OrderCreateSerializer
        if self.action == 'update_status':
            return OrderStatusUpdateSerializer
        return OrderSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'create', 'download_invoice']:
            return [IsAuthenticated()]
        return [IsAdminUser()]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        
        # Send WhatsApp notification to admin about new order
        try:
            from .whatsapp_service import send_order_notification_whatsapp
            # Send notification asynchronously (in background) to not delay response
            import threading
            thread = threading.Thread(target=send_order_notification_whatsapp, args=(order,))
            thread.daemon = True
            thread.start()
        except Exception as e:
            # Don't fail order creation if WhatsApp notification fails
            print(f"Failed to send WhatsApp notification: {str(e)}")
        
        return Response(
            OrderSerializer(order, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['patch'], permission_classes=[IsAdminUser])
    def update_status(self, request, pk=None):
        order = self.get_object()
        serializer = self.get_serializer(order, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated])
    def download_invoice(self, request, pk=None):
        """Download invoice as PDF"""
        # Use get_object() to respect queryset filtering (user can only see their own orders)
        # This will automatically return 404 if order doesn't exist or user doesn't have access
        order = self.get_object()
        
        # Prefetch items and products for invoice generation
        # We already have the order from get_object(), so we can safely refetch with prefetch
        order = Order.objects.prefetch_related('items__product').get(pk=order.pk)
        
        try:
            pdf_buffer = generate_invoice_pdf(order)
            response = HttpResponse(pdf_buffer, content_type='application/pdf')
            response['Content-Disposition'] = f'attachment; filename="invoice_{order.id}.pdf"'
            return response
        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            import traceback
            error_trace = traceback.format_exc()
            print(f"Invoice generation error: {error_trace}")
            return Response(
                {'error': f'Failed to generate invoice: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

