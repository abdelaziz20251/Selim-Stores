# Selim Store - Quick Setup Guide

## Prerequisites

- Python 3.11+
- Node.js 18+
- pip and npm/yarn

## Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env
# Edit .env with your settings

# Run migrations
python manage.py migrate

# Create superuser (optional, for admin access)
python manage.py createsuperuser

# Seed products
python manage.py seed_products

# Run development server
python manage.py runserver
```

Backend will be available at `http://localhost:8000`

## Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local
# Edit .env.local and set NEXT_PUBLIC_API_URL=http://localhost:8000

# Run development server
npm run dev
```

Frontend will be available at `http://localhost:3000`

## Testing the Application

1. **Register a new user**: Navigate to `/auth/register`
2. **Login**: Use credentials at `/auth/login`
3. **Browse products**: Visit `/products`
4. **View product detail**: Click on any product
5. **Add to cart**: Click "Add to Cart" on product page
6. **Checkout**: Go to `/cart` and proceed to checkout
7. **View orders**: Check `/account` for order history

## Admin Access

1. Create a superuser: `python manage.py createsuperuser`
2. Login with superuser credentials
3. Access admin dashboard at `/admin`
4. Manage products, orders, and view analytics

## API Testing

Import `API_COLLECTION.json` into Postman or Insomnia to test all endpoints.

Set environment variables:
- `base_url`: `http://localhost:8000`
- `access_token`: (obtained from login endpoint)

## Common Issues

### CORS Errors
Ensure `CORS_ALLOWED_ORIGINS` in backend `.env` includes `http://localhost:3000`

### Database Issues
```bash
python manage.py makemigrations
python manage.py migrate
```

### Frontend Build Errors
```bash
rm -rf .next node_modules
npm install
npm run build
```

### Image Upload Issues
Ensure `media` directory exists in backend folder:
```bash
mkdir backend/media
mkdir backend/media/products
```

## Production Deployment

See main README.md for deployment instructions to Vercel (frontend) and Railway (backend).

