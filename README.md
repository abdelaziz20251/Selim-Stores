# Selim Store - E-commerce Platform

A production-ready, full-featured e-commerce web application for selling bags, built with Next.js and Django REST Framework.

## Architecture

- **Frontend**: Next.js 15+ (App Router), TypeScript, Zustand, Tailwind CSS
- **Backend**: Django + Django REST Framework, JWT Authentication
- **Database**: SQLite (dev) / PostgreSQL (prod)
- **API**: REST over HTTPS with CORS

## Project Structure

```
selim_store/
├── backend/          # Django REST API
├── frontend/         # Next.js application
├── README.md         # This file
└── .gitignore
```

## Local Setup

### Prerequisites

- Python 3.11+
- Node.js 18+
- pip and npm/yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Copy environment file:
```bash
cp .env.example .env
```

5. Run migrations:
```bash
python manage.py migrate
```

6. Load seed data:
```bash
python manage.py loaddata seed_data.json
# OR run the seed script:
python manage.py seed_products
```

7. Create superuser (optional):
```bash
python manage.py createsuperuser
```

8. Run development server:
```bash
python manage.py runserver
```

Backend will run on `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment file:
```bash
cp .env.example .env.local
```

4. Update `.env.local` with your backend URL (default: `http://localhost:8000`)

5. Run development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## Environment Variables

### Backend (.env)

See `backend/.env.example` for all required variables.

Key variables:
- `SECRET_KEY`: Django secret key
- `DEBUG`: Set to `False` in production
- `DATABASE_URL`: PostgreSQL connection string (optional, defaults to SQLite)
- `CORS_ALLOWED_ORIGINS`: Frontend URL(s)

### Frontend (.env.local)

See `frontend/.env.example` for all required variables.

Key variables:
- `NEXT_PUBLIC_API_URL`: Backend API URL (e.g., `http://localhost:8000`)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - List products (with filters, pagination)
- `GET /api/products/<slug>` - Get product detail

### Orders
- `POST /api/orders` - Create order (authenticated)
- `GET /api/orders` - List user orders (authenticated)
- `GET /api/orders/<id>` - Get order detail (authenticated)

### Admin
- `GET /api/admin/stats` - Analytics dashboard
- `GET /api/admin/products` - List all products
- `POST /api/admin/products` - Create product
- `PUT /api/admin/products/<id>` - Update product
- `DELETE /api/admin/products/<id>` - Delete product
- `POST /api/admin/products/<id>/images` - Upload product image
- `GET /api/admin/orders` - List all orders
- `PATCH /api/admin/orders/<id>` - Update order status

See `API_COLLECTION.json` for complete API documentation with example requests.

## Database

### Development (SQLite)
SQLite is used by default. No additional setup required.

### Production (PostgreSQL)
1. Set `DATABASE_URL` in backend `.env`:
```
DATABASE_URL=postgresql://user:password@localhost:5432/selim_store
```

2. Install PostgreSQL adapter:
```bash
pip install psycopg2-binary
```

3. Run migrations:
```bash
python manage.py migrate
```

## Testing

### Backend Tests
```bash
cd backend
python manage.py test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Deployment

### Backend Deployment (Railway)

1. Create account on [Railway](https://railway.app)
2. Create new project and connect GitHub repository
3. Add PostgreSQL service
4. Set environment variables in Railway dashboard:
   - `SECRET_KEY`
   - `DEBUG=False`
   - `DATABASE_URL` (auto-provided by Railway PostgreSQL)
   - `CORS_ALLOWED_ORIGINS` (your frontend URL)
5. Deploy and run migrations:
   ```bash
   railway run python manage.py migrate
   railway run python manage.py seed_products
   ```

### Frontend Deployment (Vercel)

1. Push code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Set environment variables:
   - `NEXT_PUBLIC_API_URL` (your backend URL)
4. Deploy

### Production Checklist

- [ ] Set `DEBUG=False` in backend
- [ ] Configure proper `CORS_ALLOWED_ORIGINS`
- [ ] Use PostgreSQL database
- [ ] Set secure `SECRET_KEY`
- [ ] Configure image storage (S3/Cloudinary)
- [ ] Enable HTTPS
- [ ] Set up monitoring and error tracking

## Common Troubleshooting

### CORS Errors
Ensure `CORS_ALLOWED_ORIGINS` in backend `.env` includes your frontend URL.

### Database Migration Issues
```bash
python manage.py makemigrations
python manage.py migrate
```

### Frontend Build Errors
Clear `.next` folder and rebuild:
```bash
rm -rf .next
npm run build
```

### Image Upload Issues
Ensure `MEDIA_ROOT` directory exists and has write permissions.

## License

MIT

