from io import BytesIO
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from django.http import HttpResponse
from .models import Order
from products.models import StoreSettings


def generate_invoice_pdf(order: Order):
    """Generate a PDF invoice for an order"""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.5*inch, bottomMargin=0.5*inch)
    story = []
    
    # Get styles
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#7A4E2D'),
        spaceAfter=30,
        alignment=TA_CENTER,
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#1F1A16'),
        spaceAfter=12,
    )
    
    # Get store settings
    store_settings = StoreSettings.get_settings()
    
    # Header
    story.append(Paragraph("SELIM STORE", title_style))
    story.append(Paragraph("Premium Bags", styles['Normal']))
    story.append(Spacer(1, 0.3*inch))
    
    # Invoice Title
    story.append(Paragraph(f"INVOICE # {order.id}", heading_style))
    story.append(Spacer(1, 0.2*inch))
    
    # Order Information Table
    order_info_data = [
        ['Order Date:', order.created_at.strftime('%B %d, %Y')],
        ['Order Status:', order.status.upper()],
        ['Order ID:', f"#{order.id}"],
    ]
    
    order_info_table = Table(order_info_data, colWidths=[2*inch, 4*inch])
    order_info_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#FAF7F2')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.HexColor('#1F1A16')),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E7DED4')),
    ]))
    story.append(order_info_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Billing and Shipping Address
    address_data = [
        ['Billing Address', 'Shipping Address'],
        [
            f"{order.user.username if order.user else 'Guest'}\n{order.user.email if order.user else ''}",
            f"{order.full_name}\n{order.address_line1}\n{order.address_line2 if order.address_line2 else ''}\n{order.city}\nPhone: {order.phone}"
        ],
    ]
    
    address_table = Table(address_data, colWidths=[3*inch, 3*inch])
    address_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#7A4E2D')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTNAME', (0, 1), (-1, 1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('FONTSIZE', (0, 1), (-1, 1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E7DED4')),
    ]))
    story.append(address_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Order Items Table
    items_data = [['Item', 'Quantity', 'Unit Price', 'Subtotal']]
    
    for item in order.items.all():
        items_data.append([
            item.product.name,
            str(item.quantity),
            f"${item.unit_price:.2f}",
            f"${item.subtotal:.2f}"
        ])
    
    items_table = Table(items_data, colWidths=[3*inch, 1*inch, 1.5*inch, 1.5*inch])
    items_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#7A4E2D')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
        ('ALIGN', (2, 1), (-1, -1), 'RIGHT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('FONTSIZE', (0, 1), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E7DED4')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#FAF7F2')]),
    ]))
    story.append(items_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Calculate totals
    # Convert to float to avoid Decimal/float type mismatch
    subtotal = float(sum(item.subtotal for item in order.items.all()))
    total = float(order.total_amount)
    
    # Calculate shipping and tax if store settings exist
    shipping_fee = float(store_settings.shipping_fee) if store_settings else 0.0
    tax_rate = float(store_settings.tax_rate) if store_settings else 0.0
    tax_amount = subtotal * (tax_rate / 100) if tax_rate > 0 else 0.0
    
    # Calculate what the total should be with shipping and tax
    calculated_total = subtotal + shipping_fee + tax_amount
    
    # If order.total_amount matches calculated_total, show breakdown
    # Otherwise, just show subtotal and total (for older orders)
    show_breakdown = abs(total - calculated_total) < 0.01
    
    # Totals Table
    totals_data = [
        ['Subtotal:', f"${subtotal:.2f}"],
    ]
    
    if show_breakdown:
        if shipping_fee > 0:
            totals_data.append(['Shipping:', f"${shipping_fee:.2f}"])
        if tax_amount > 0:
            totals_data.append([f'Tax ({tax_rate}%):', f"${tax_amount:.2f}"])
    
    totals_data.append(['TOTAL:', f"${total:.2f}"])
    
    totals_table = Table(totals_data, colWidths=[4*inch, 2*inch])
    totals_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (0, -1), 'RIGHT'),
        ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
        ('FONTNAME', (0, 0), (0, -2), 'Helvetica'),
        ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -2), 10),
        ('FONTSIZE', (0, -1), (-1, -1), 14),
        ('TEXTCOLOR', (0, -1), (-1, -1), colors.HexColor('#7A4E2D')),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('LINEABOVE', (0, -1), (-1, -1), 1, colors.HexColor('#7A4E2D')),
    ]))
    story.append(totals_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Footer
    footer_style = ParagraphStyle(
        'Footer',
        parent=styles['Normal'],
        fontSize=9,
        textColor=colors.HexColor('#6E6258'),
        alignment=TA_CENTER,
    )
    story.append(Spacer(1, 0.2*inch))
    story.append(Paragraph("Thank you for your purchase!", footer_style))
    story.append(Paragraph("Selim Store - Premium Bags for Every Occasion", footer_style))
    
    # Build PDF
    doc.build(story)
    buffer.seek(0)
    return buffer


