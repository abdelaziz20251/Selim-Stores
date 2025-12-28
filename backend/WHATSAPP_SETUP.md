# WhatsApp Notification Setup Guide

This guide will help you set up WhatsApp notifications for new orders using Twilio.

## Prerequisites

1. A Twilio account (sign up at https://www.twilio.com/)
2. A WhatsApp Business API account (or use Twilio's sandbox for testing)

## Setup Steps

### 1. Install Dependencies

```bash
pip install twilio==9.0.0
```

### 2. Get Twilio Credentials

1. Log in to your Twilio Console: https://console.twilio.com/
2. Go to Account → API Keys & Tokens
3. Copy your **Account SID** and **Auth Token**

### 3. Set Up WhatsApp (Choose One Option)

#### Option A: Twilio Sandbox (For Testing)

1. Go to https://console.twilio.com/us1/develop/sms/try-it-out/whatsapp-learn
2. Follow the instructions to join the sandbox
3. You'll get a sandbox number like `whatsapp:+14155238886`
4. Send the join code to the sandbox number from your WhatsApp

#### Option B: WhatsApp Business API (For Production)

1. Apply for WhatsApp Business API access through Twilio
2. Get your approved WhatsApp Business number
3. Use that number as your `TWILIO_WHATSAPP_FROM`

### 4. Configure Environment Variables

Create or update your `.env` file in the `backend` directory:

```env
# Twilio Configuration
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886  # Your Twilio WhatsApp number
ADMIN_WHATSAPP_NUMBER=+201158300617  # Your WhatsApp number to receive notifications
```

### 5. Test the Setup

1. Place a test order through your website
2. You should receive a WhatsApp message with order details
3. Check the Django console/logs for any errors

## Features

- ✅ Sends WhatsApp notification when a new order is placed
- ✅ Includes order details: customer info, items, total amount
- ✅ Runs asynchronously (doesn't delay order creation)
- ✅ Gracefully handles errors (won't break order creation if WhatsApp fails)

## Notes

- **PDF Attachments**: Currently, the service sends order details via text. To send PDF invoices, you'll need to:
  1. Host PDFs at a publicly accessible URL (e.g., AWS S3, Google Cloud Storage)
  2. Use the `send_order_notification_with_media()` function with the PDF URL
  
- **Sandbox Limitations**: Twilio's sandbox has limitations:
  - You can only message numbers that have joined the sandbox
  - Media attachments require public URLs
  - For production, upgrade to WhatsApp Business API

## Troubleshooting

1. **No message received**: 
   - Check that your number has joined the Twilio sandbox
   - Verify environment variables are set correctly
   - Check Django logs for error messages

2. **Authentication errors**:
   - Verify your Account SID and Auth Token are correct
   - Make sure there are no extra spaces in your .env file

3. **Number format errors**:
   - Ensure numbers are in E.164 format: `+[country code][number]`
   - For WhatsApp, prefix with `whatsapp:` (e.g., `whatsapp:+201158300617`)

## Support

For Twilio support, visit: https://support.twilio.com/

