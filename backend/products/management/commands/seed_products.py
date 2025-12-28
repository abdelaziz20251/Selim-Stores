from django.core.management.base import BaseCommand
from products.models import Product, ProductImage, Category
from decimal import Decimal
import os


class Command(BaseCommand):
    help = 'Seed the database with sample bag products'

    def handle(self, *args, **options):
        self.stdout.write('Seeding products...')

        # Create categories
        categories = {
            'backpacks': Category.objects.get_or_create(
                name='Backpacks',
                defaults={'description': 'Stylish and functional backpacks for everyday use'}
            )[0],
            'handbags': Category.objects.get_or_create(
                name='Handbags',
                defaults={'description': 'Elegant handbags for any occasion'}
            )[0],
            'tote-bags': Category.objects.get_or_create(
                name='Tote Bags',
                defaults={'description': 'Spacious tote bags perfect for shopping and travel'}
            )[0],
            'messenger-bags': Category.objects.get_or_create(
                name='Messenger Bags',
                defaults={'description': 'Professional messenger bags'}
            )[0],
        }

        # Sample products
        products_data = [
            {
                'name': 'Classic Leather Backpack',
                'description': 'A timeless leather backpack with multiple compartments. Perfect for work or travel.',
                'price': Decimal('149.99'),
                'sale_price': Decimal('119.99'),
                'category': categories['backpacks'],
                'material': 'leather',
                'color': 'brown',
                'stock_quantity': 25,
            },
            {
                'name': 'Modern Canvas Backpack',
                'description': 'Lightweight and durable canvas backpack with laptop compartment.',
                'price': Decimal('79.99'),
                'category': categories['backpacks'],
                'material': 'canvas',
                'color': 'black',
                'stock_quantity': 40,
            },
            {
                'name': 'Elegant Leather Handbag',
                'description': 'Sophisticated leather handbag with gold-tone hardware. Perfect for evening events.',
                'price': Decimal('199.99'),
                'category': categories['handbags'],
                'material': 'leather',
                'color': 'black',
                'stock_quantity': 15,
            },
            {
                'name': 'Designer Tote Bag',
                'description': 'Large capacity tote bag made from premium materials. Ideal for shopping and daily use.',
                'price': Decimal('89.99'),
                'sale_price': Decimal('69.99'),
                'category': categories['tote-bags'],
                'material': 'canvas',
                'color': 'beige',
                'stock_quantity': 30,
            },
            {
                'name': 'Professional Messenger Bag',
                'description': 'Sleek messenger bag designed for professionals. Features padded laptop compartment.',
                'price': Decimal('129.99'),
                'category': categories['messenger-bags'],
                'material': 'nylon',
                'color': 'gray',
                'stock_quantity': 20,
            },
            {
                'name': 'Vintage Style Backpack',
                'description': 'Retro-inspired backpack with vintage charm. Made from high-quality materials.',
                'price': Decimal('99.99'),
                'category': categories['backpacks'],
                'material': 'canvas',
                'color': 'brown',
                'stock_quantity': 18,
            },
            {
                'name': 'Luxury Leather Handbag',
                'description': 'Premium leather handbag with intricate detailing. A statement piece for any wardrobe.',
                'price': Decimal('299.99'),
                'sale_price': Decimal('249.99'),
                'category': categories['handbags'],
                'material': 'leather',
                'color': 'red',
                'stock_quantity': 10,
            },
            {
                'name': 'Eco-Friendly Tote Bag',
                'description': 'Sustainable tote bag made from recycled materials. Stylish and environmentally conscious.',
                'price': Decimal('59.99'),
                'category': categories['tote-bags'],
                'material': 'cotton',
                'color': 'green',
                'stock_quantity': 50,
            },
            {
                'name': 'Compact Crossbody Bag',
                'description': 'Small but spacious crossbody bag. Perfect for essentials when on the go.',
                'price': Decimal('69.99'),
                'category': categories['handbags'],
                'material': 'polyester',
                'color': 'black',
                'stock_quantity': 35,
            },
            {
                'name': 'Travel Backpack',
                'description': 'Large travel backpack with multiple pockets and compartments. Perfect for adventures.',
                'price': Decimal('179.99'),
                'category': categories['backpacks'],
                'material': 'nylon',
                'color': 'blue',
                'stock_quantity': 22,
            },
        ]

        created_count = 0
        for product_data in products_data:
            product, created = Product.objects.get_or_create(
                name=product_data['name'],
                defaults=product_data
            )
            if created:
                created_count += 1
                self.stdout.write(f'Created: {product.name}')

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully seeded {created_count} products. '
                f'Total products in database: {Product.objects.count()}'
            )
        )

