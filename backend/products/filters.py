import django_filters
from .models import Product, Material, Color


class ProductFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name='category__slug', lookup_expr='iexact')
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    # Support both old string values and new FK relationships
    material = django_filters.CharFilter(method='filter_material')
    color = django_filters.CharFilter(method='filter_color')
    is_active = django_filters.BooleanFilter(field_name='is_active')

    def filter_material(self, queryset, name, value):
        """Filter by material slug or name (supports both old string values and new FK)"""
        if not value:
            return queryset
        try:
            # Try to find by slug first (for new FK relationships)
            material = Material.objects.filter(slug__iexact=value).first()
            if material:
                return queryset.filter(material=material)
            # Try to find by name as fallback
            material = Material.objects.filter(name__iexact=value).first()
            if material:
                return queryset.filter(material=material)
            # Fallback to old string field for backward compatibility
            return queryset.filter(material_old__iexact=value)
        except Exception as e:
            # If Material model doesn't exist or query fails, fallback to old field
            return queryset.filter(material_old__iexact=value)

    def filter_color(self, queryset, name, value):
        """Filter by color slug or name (supports both old string values and new FK)"""
        if not value:
            return queryset
        try:
            # Try to find by slug first (for new FK relationships)
            color = Color.objects.filter(slug__iexact=value).first()
            if color:
                return queryset.filter(color=color)
            # Try to find by name as fallback
            color = Color.objects.filter(name__iexact=value).first()
            if color:
                return queryset.filter(color=color)
            # Fallback to old string field for backward compatibility
            return queryset.filter(color_old__iexact=value)
        except Exception as e:
            # If Color model doesn't exist or query fails, fallback to old field
            return queryset.filter(color_old__iexact=value)

    class Meta:
        model = Product
        fields = ['category', 'min_price', 'max_price', 'material', 'color', 'is_active']

