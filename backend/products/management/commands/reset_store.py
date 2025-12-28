from django.core.management.base import BaseCommand
from django.db import transaction

from orders.models import Order, OrderItem
from products.models import Product, ProductImage, Category


class Command(BaseCommand):
    help = "Clear all products, categories, and orders, then seed dummy bag products."

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING("Clearing orders and products..."))

        # Delete order-related data first due to FK constraints
        OrderItem.objects.all().delete()
        Order.objects.all().delete()

        # Delete product images and products
        ProductImage.objects.all().delete()
        Product.objects.all().delete()

        # Optionally clear categories as well so we only keep bag-related ones
        Category.objects.all().delete()

        self.stdout.write(self.style.SUCCESS("All existing orders and products removed."))

        # Import and run the existing seed command logic
        from products.management.commands.seed_products import Command as SeedProductsCommand

        self.stdout.write(self.style.WARNING("Seeding dummy bag products..."))
        seed_command = SeedProductsCommand()
        seed_command.handle()

        self.stdout.write(self.style.SUCCESS("Store reset complete with dummy bag products."))










