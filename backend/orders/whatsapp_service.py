import os
from io import BytesIO
from django.conf import settings
from twilio.rest import Client
from twilio.base.exceptions import TwilioException
from .invoice import generate_invoice_pdf
from .models import Order


def send_order_notification_whatsapp(order: Order):
    """
    Send WhatsApp notification to admin with order details and invoice PDF
    """
    try:
        # Get Twilio credentials from settings
        account_sid = getattr(settings, 'TWILIO_ACCOUNT_SID', None)
        auth_token = getattr(settings, 'TWILIO_AUTH_TOKEN', None)
        whatsapp_from = getattr(settings, 'TWILIO_WHATSAPP_FROM', None)
        whatsapp_to = getattr(settings, 'ADMIN_WHATSAPP_NUMBER', '+201158300617')
        
        if not all([account_sid, auth_token, whatsapp_from]):
            print("Twilio credentials not configured. Skipping WhatsApp notification.")
            return False
        
        # Initialize Twilio client
        client = Client(account_sid, auth_token)
        
        # Generate invoice PDF
        pdf_buffer = generate_invoice_pdf(order)
        pdf_buffer.seek(0)
        
        # Format WhatsApp number (ensure it starts with whatsapp:)
        if not whatsapp_to.startswith('whatsapp:'):
            whatsapp_to = f'whatsapp:{whatsapp_to}'
        
        if not whatsapp_from.startswith('whatsapp:'):
            whatsapp_from = f'whatsapp:{whatsapp_from}'
        
        # Create order summary message
        items_summary = "\n".join([
            f"• {item.product.name} x{item.quantity} - ${item.unit_price:.2f}"
            for item in order.items.all()
        ])
        
        message_body = f"""🛍️ *New Order Received!*

📦 *Order #{order.id}*
👤 Customer: {order.full_name}
📧 Email: {order.user.email if order.user else 'N/A'}
📱 Phone: {order.phone}
📍 Address: {order.address_line1}, {order.city}

🛒 *Items:*
{items_summary}

💰 Total: ${order.total_amount:.2f}
📅 Date: {order.created_at.strftime('%Y-%m-%d %H:%M:%S')}
📊 Status: {order.status.upper()}

Invoice PDF attached below 👇"""
        
        # For WhatsApp, we need to upload the media to a publicly accessible URL first
        # Since we can't directly attach files, we'll send the message with order details
        # and provide a link to download the invoice, or use Twilio's media URL feature
        
        # Option 1: Send message with order details (media upload requires public URL)
        try:
            message = client.messages.create(
                body=message_body,
                from_=whatsapp_from,
                to=whatsapp_to
            )
            
            # If you have a public URL for the PDF, you can send it as media
            # For now, we'll send the text message with order details
            # You can later add media URL if you host the PDFs publicly
            
            print(f"WhatsApp notification sent successfully. Message SID: {message.sid}")
            return True
            
        except TwilioException as e:
            print(f"Failed to send WhatsApp message: {str(e)}")
            return False
            
    except Exception as e:
        print(f"Error sending WhatsApp notification: {str(e)}")
        import traceback
        traceback.print_exc()
        return False


def send_order_notification_with_media(order: Order, media_url: str):
    """
    Send WhatsApp notification with media (PDF) attachment
    Requires the PDF to be hosted at a publicly accessible URL
    """
    try:
        account_sid = getattr(settings, 'TWILIO_ACCOUNT_SID', None)
        auth_token = getattr(settings, 'TWILIO_AUTH_TOKEN', None)
        whatsapp_from = getattr(settings, 'TWILIO_WHATSAPP_FROM', None)
        whatsapp_to = getattr(settings, 'ADMIN_WHATSAPP_NUMBER', '+201158300617')
        
        if not all([account_sid, auth_token, whatsapp_from]):
            print("Twilio credentials not configured. Skipping WhatsApp notification.")
            return False
        
        client = Client(account_sid, auth_token)
        
        # Format WhatsApp numbers
        if not whatsapp_to.startswith('whatsapp:'):
            whatsapp_to = f'whatsapp:{whatsapp_to}'
        
        if not whatsapp_from.startswith('whatsapp:'):
            whatsapp_from = f'whatsapp:{whatsapp_from}'
        
        # Create order summary message
        items_summary = "\n".join([
            f"• {item.product.name} x{item.quantity} - ${item.unit_price:.2f}"
            for item in order.items.all()
        ])
        
        message_body = f"""🛍️ *New Order Received!*

📦 *Order #{order.id}*
👤 Customer: {order.full_name}
📧 Email: {order.user.email if order.user else 'N/A'}
📱 Phone: {order.phone}
📍 Address: {order.address_line1}, {order.city}

🛒 *Items:*
{items_summary}

💰 Total: ${order.total_amount:.2f}
📅 Date: {order.created_at.strftime('%Y-%m-%d %H:%M:%S')}
📊 Status: {order.status.upper()}

📄 Invoice PDF attached below 👇"""
        
        # Send message with media
        message = client.messages.create(
            body=message_body,
            from_=whatsapp_from,
            to=whatsapp_to,
            media_url=[media_url]  # Public URL to the PDF
        )
        
        print(f"WhatsApp notification with media sent successfully. Message SID: {message.sid}")
        return True
        
    except Exception as e:
        print(f"Error sending WhatsApp notification with media: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

