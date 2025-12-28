from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import admin_stats
from products.admin_views import (
    AdminProductViewSet, AdminCategoryViewSet, AdminMaterialViewSet,
    AdminColorViewSet, AdminStoreSettingsViewSet
)
from products.review_views import ReviewViewSet
from orders.admin_views import AdminOrderViewSet

router = DefaultRouter()
router.register(r'products', AdminProductViewSet, basename='admin-product')
router.register(r'categories', AdminCategoryViewSet, basename='admin-category')
router.register(r'materials', AdminMaterialViewSet, basename='admin-material')
router.register(r'colors', AdminColorViewSet, basename='admin-color')
router.register(r'settings', AdminStoreSettingsViewSet, basename='admin-settings')
router.register(r'orders', AdminOrderViewSet, basename='admin-order')
router.register(r'reviews', ReviewViewSet, basename='admin-review')

urlpatterns = [
    path('stats', admin_stats, name='admin-stats'),
    path('', include(router.urls)),
]
