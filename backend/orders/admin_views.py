from rest_framework import viewsets, status
from rest_framework.permissions import IsAdminUser
from rest_framework.decorators import action
from rest_framework.response import Response
from django.http import HttpResponse
from .models import Order
from .serializers import OrderSerializer, OrderStatusUpdateSerializer
from .invoice import generate_invoice_pdf


class AdminOrderViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Order.objects.all().prefetch_related('items__product', 'items__product__images')
    serializer_class = OrderSerializer
    permission_classes = [IsAdminUser]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    @action(detail=True, methods=['patch'], permission_classes=[IsAdminUser])
    def update_status(self, request, pk=None):
        order = self.get_object()
        serializer = OrderStatusUpdateSerializer(order, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(OrderSerializer(order, context={'request': request}).data)

    @action(detail=True, methods=['get'], permission_classes=[IsAdminUser])
    def download_invoice(self, request, pk=None):
        """Download invoice as PDF"""
        # Use get_object() to respect queryset filtering
        order = self.get_object()
        
        # Prefetch items and products for invoice generation
        from .models import Order
        order = Order.objects.prefetch_related('items__product').get(pk=order.pk)
        
        try:
            pdf_buffer = generate_invoice_pdf(order)
            response = HttpResponse(pdf_buffer, content_type='application/pdf')
            response['Content-Disposition'] = f'attachment; filename="invoice_{order.id}.pdf"'
            return response
        except Exception as e:
            import traceback
            error_trace = traceback.format_exc()
            print(f"Invoice generation error: {error_trace}")
            return Response(
                {'error': f'Failed to generate invoice: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

