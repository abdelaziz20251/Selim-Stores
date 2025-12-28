from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from django.db.models import Sum, Count, Avg, Q
from django.utils import timezone
from datetime import timedelta
from orders.models import Order, OrderItem
from products.models import Product


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_stats(request):
    # Date ranges
    today = timezone.now().date()
    last_7_days = today - timedelta(days=7)
    last_30_days = today - timedelta(days=30)

    # Total sales
    total_sales = Order.objects.filter(status__in=['paid', 'shipped', 'delivered']).aggregate(
        total=Sum('total_amount')
    )['total'] or 0

    # Orders count
    total_orders = Order.objects.count()
    orders_last_7_days = Order.objects.filter(created_at__date__gte=last_7_days).count()
    orders_last_30_days = Order.objects.filter(created_at__date__gte=last_30_days).count()

    # Average order value
    avg_order_value = Order.objects.filter(status__in=['paid', 'shipped', 'delivered']).aggregate(
        avg=Avg('total_amount')
    )['avg'] or 0

    # Best selling products
    best_selling = OrderItem.objects.values(
        'product__id', 'product__name', 'product__slug'
    ).annotate(
        total_sold=Sum('quantity'),
        total_revenue=Sum('quantity') * Avg('unit_price')
    ).order_by('-total_sold')[:10]

    # Sales by day (last 30 days)
    sales_by_day = Order.objects.filter(
        created_at__date__gte=last_30_days,
        status__in=['paid', 'shipped', 'delivered']
    ).extra(
        select={'day': 'date(created_at)'}
    ).values('day').annotate(
        sales=Sum('total_amount'),
        orders=Count('id')
    ).order_by('day')

    # Orders by status
    orders_by_status = Order.objects.values('status').annotate(
        count=Count('id')
    ).order_by('status')

    return Response({
        'total_sales': float(total_sales),
        'total_orders': total_orders,
        'orders_last_7_days': orders_last_7_days,
        'orders_last_30_days': orders_last_30_days,
        'average_order_value': float(avg_order_value),
        'best_selling_products': list(best_selling),
        'sales_by_day': list(sales_by_day),
        'orders_by_status': list(orders_by_status),
    })

