# Selim Store - Complete Project Documentation

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Features](#features)
6. [Database Models](#database-models)
7. [API Endpoints](#api-endpoints)
8. [Frontend Structure](#frontend-structure)
9. [State Management](#state-management)
10. [Setup & Installation](#setup--installation)
11. [Running the Application](#running-the-application)
12. [Deployment](#deployment)
13. [Key Functionalities](#key-functionalities)

---

## 🎯 Project Overview

**Selim Store** is a full-featured, production-ready e-commerce web application designed for selling bags. It provides a complete shopping experience with user authentication, product browsing, shopping cart, order management, and an admin dashboard for store management.

### Key Highlights

- **Modern Stack**: Built with Next.js 15+ and Django REST Framework
- **Type-Safe**: Full TypeScript support on the frontend
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **JWT Authentication**: Secure token-based authentication
- **Admin Dashboard**: Complete admin panel for managing products, orders, and analytics
- **Order Management**: Full order lifecycle with status tracking
- **WhatsApp Integration**: Automated order notifications via Twilio
- **Invoice Generation**: PDF invoice generation for orders

---

## 🏗️ Architecture

The project follows a **decoupled architecture** with a clear separation between frontend and backend:

```
┌─────────────────┐         HTTP/REST API         ┌─────────────────┐
│                 │ ◄─────────────────────────────► │                 │
│   Next.js       │         (JWT Auth)              │   Django REST   │
│   Frontend      │                                 │   Framework     │
│   (Port 3000)   │                                 │   (Port 8000)   │
│                 │                                 │                 │
└─────────────────┘                                 └─────────────────┘
         │                                                    │
         │                                                    │
         ▼                                                    ▼
┌─────────────────┐                                 ┌─────────────────┐
│  Browser        │                                 │   SQLite/       │
│  LocalStorage   │                                 │   PostgreSQL    │
│  (State)        │                                 │   (Database)    │
└─────────────────┘                                 └─────────────────┘
```

### Communication Flow

1. **Frontend** makes HTTP requests to **Backend API**
2. **Backend** validates requests using JWT tokens
3. **Backend** queries the database and returns JSON responses
4. **Frontend** updates UI based on API responses
5. **State** is managed client-side using Zustand stores

---

## 🛠️ Technology Stack

### Frontend

- **Framework**: Next.js 15.1.6 (App Router)
- **Language**: TypeScript 5.3.3
- **UI Library**: React 18.3.1
- **State Management**: Zustand 4.5.0
- **Styling**: Tailwind CSS 3.4.19
- **HTTP Client**: Axios 1.6.7
- **Notifications**: React Hot Toast 2.4.1
- **Charts**: Recharts 2.10.4 (for admin analytics)

### Backend

- **Framework**: Django 5.0.1
- **API**: Django REST Framework 3.14.0
- **Authentication**: djangorestframework-simplejwt 5.3.1
- **CORS**: django-cors-headers 4.3.1
- **Filtering**: django-filter 23.5
- **Image Processing**: Pillow 10.2.0
- **PDF Generation**: Reportlab 4.0.9
- **WhatsApp**: Twilio (>=9.0.0)
- **Database**: SQLite (dev) / PostgreSQL (prod)

---

## 📁 Project Structure

```
Selim_Store/
├── backend/                          # Django REST API
│   ├── accounts/                     # User authentication app
│   │   ├── models.py                 # Custom User model
│   │   ├── views.py                  # Auth views (register, login, profile)
│   │   ├── serializers.py            # User serializers
│   │   └── urls.py                   # Auth endpoints
│   │
│   ├── products/                     # Products management app
│   │   ├── models.py                 # Product, Category, Material, Color, Review models
│   │   ├── views.py                  # Product CRUD operations
│   │   ├── serializers.py            # Product serializers
│   │   ├── filters.py                # Product filtering
│   │   ├── review_views.py            # Review management
│   │   └── urls.py                   # Product endpoints
│   │
│   ├── orders/                       # Order management app
│   │   ├── models.py                 # Order, OrderItem models
│   │   ├── views.py                  # Order creation and management
│   │   ├── serializers.py            # Order serializers
│   │   ├── invoice.py                # PDF invoice generation
│   │   ├── whatsapp_service.py       # WhatsApp notifications
│   │   └── urls.py                   # Order endpoints
│   │
│   ├── analytics/                    # Admin analytics app
│   │   ├── views.py                  # Analytics dashboard data
│   │   └── urls.py                   # Admin endpoints
│   │
│   ├── selim_store_backend/          # Django project settings
│   │   ├── settings.py               # Main configuration
│   │   ├── urls.py                   # Root URL configuration
│   │   └── wsgi.py                   # WSGI configuration
│   │
│   ├── manage.py                     # Django management script
│   ├── requirements.txt              # Python dependencies
│   ├── db.sqlite3                    # SQLite database (dev)
│   └── media/                        # Uploaded media files
│       └── products/                 # Product images
│
├── frontend/                         # Next.js application
│   ├── app/                          # Next.js App Router pages
│   │   ├── page.tsx                  # Home page
│   │   ├── layout.tsx                # Root layout
│   │   ├── products/                 # Product pages
│   │   │   ├── page.tsx              # Product listing
│   │   │   └── [slug]/page.tsx       # Product detail
│   │   ├── auth/                     # Authentication pages
│   │   │   ├── login/page.tsx        # Login page
│   │   │   └── register/page.tsx     # Registration page
│   │   ├── cart/page.tsx             # Shopping cart
│   │   ├── checkout/page.tsx         # Checkout page
│   │   ├── account/page.tsx          # User account
│   │   ├── orders/[id]/page.tsx      # Order details
│   │   ├── favorites/page.tsx        # Favorites/wishlist
│   │   └── admin/                    # Admin dashboard
│   │       ├── page.tsx              # Admin home
│   │       ├── products/page.tsx     # Product management
│   │       ├── orders/page.tsx       # Order management
│   │       ├── reviews/page.tsx      # Review management
│   │       └── settings/page.tsx     # Store settings
│   │
│   ├── components/                   # React components
│   │   ├── layout/                   # Layout components
│   │   │   ├── Header.tsx            # Navigation header
│   │   │   └── Footer.tsx            # Site footer
│   │   ├── home/                     # Home page components
│   │   │   ├── FeaturedCarousel.tsx  # Featured products carousel
│   │   │   └── HomeProducts.tsx     # Product grid
│   │   ├── products/                 # Product components
│   │   │   ├── ProductCard.tsx       # Product card display
│   │   │   ├── ProductFilters.tsx    # Filter sidebar
│   │   │   └── ProductGallery.tsx    # Product image gallery
│   │   ├── ui/                       # Reusable UI components
│   │   │   ├── Button.tsx            # Button component
│   │   │   └── ...                   # Other UI components
│   │   ├── ThemeProvider.tsx         # Theme context provider
│   │   └── ThemeToggle.tsx           # Dark/light mode toggle
│   │
│   ├── stores/                       # Zustand state stores
│   │   ├── authStore.ts              # Authentication state
│   │   ├── cartStore.ts              # Shopping cart state
│   │   ├── favoriteStore.ts          # Favorites/wishlist state
│   │   ├── productStore.ts           # Product data state
│   │   └── themeStore.ts             # Theme state
│   │
│   ├── lib/                          # Utility functions
│   │   ├── api.ts                    # API client & endpoints
│   │   ├── utils.ts                  # Helper functions
│   │   └── socialLinks.ts            # Social media links
│   │
│   ├── package.json                  # Node dependencies
│   ├── tailwind.config.ts            # Tailwind configuration
│   └── tsconfig.json                 # TypeScript configuration
│
├── README.md                         # Quick start guide
├── SETUP.md                          # Setup instructions
├── PROJECT_DOCUMENTATION.md          # This file
└── API_COLLECTION.json               # Postman API collection

```

---

## ✨ Features

### Customer Features

1. **User Authentication**
   - User registration with email validation
   - Login with JWT token-based authentication
   - User profile management
   - Password reset functionality

2. **Product Browsing**
   - Product listing with pagination
   - Advanced filtering (category, material, color, price range)
   - Search functionality
   - Product detail pages with image galleries
   - Featured products carousel on homepage

3. **Shopping Cart**
   - Add/remove items
   - Update quantities
   - Persistent cart (localStorage)
   - Stock validation
   - Real-time total calculation

4. **Order Management**
   - Secure checkout process
   - Shipping address collection
   - Order confirmation
   - Order history
   - Order status tracking
   - PDF invoice download

5. **Product Reviews**
   - Rate products (1-5 stars)
   - Write reviews
   - View all reviews
   - Edit/delete own reviews

6. **Favorites/Wishlist**
   - Save favorite products
   - Quick access to saved items

7. **Theme Support**
   - Dark/light mode toggle
   - Persistent theme preference

### Admin Features

1. **Dashboard Analytics**
   - Total sales and orders
   - Sales trends (last 7/30 days)
   - Average order value
   - Best-selling products
   - Orders by status
   - Sales charts

2. **Product Management**
   - Create, update, delete products
   - Upload multiple product images
   - Set primary image
   - Manage categories, materials, colors
   - Stock management
   - Featured product selection
   - Sale price management

3. **Order Management**
   - View all orders
   - Update order status
   - Download invoices
   - Filter orders by status

4. **Review Management**
   - View all product reviews
   - Moderate reviews

5. **Store Settings**
   - Configure shipping fees
   - Set tax rates
   - Manage store-wide settings

6. **WhatsApp Notifications**
   - Automatic order notifications to admin
   - Order details via WhatsApp

---

## 🗄️ Database Models

### User Model (`accounts/models.py`)

```python
- username: CharField (unique)
- email: EmailField (unique, required)
- phone: CharField (optional)
- password: Hashed password
- created_at: DateTimeField
```

### Product Models (`products/models.py`)

#### Category
- `name`: Category name
- `slug`: URL-friendly slug
- `description`: Category description

#### Material
- `name`: Material name (e.g., Leather, Canvas)
- `slug`: URL-friendly slug
- `description`: Material description

#### Color
- `name`: Color name
- `slug`: URL-friendly slug
- `hex_code`: Hex color code (e.g., #FF0000)

#### Product
- `name`: Product name
- `slug`: URL-friendly slug (auto-generated)
- `description`: Product description
- `price`: Regular price
- `sale_price`: Sale price (optional)
- `category`: ForeignKey to Category
- `material`: ForeignKey to Material
- `color`: ForeignKey to Color
- `stock_quantity`: Available stock
- `is_active`: Active status
- `is_featured`: Featured product flag
- `created_at`, `updated_at`: Timestamps

**Properties:**
- `current_price`: Returns sale_price if available, else price
- `is_on_sale`: Boolean indicating if product is on sale

#### ProductImage
- `product`: ForeignKey to Product
- `image`: ImageField
- `alt_text`: Alt text for accessibility
- `is_primary`: Primary image flag
- `created_at`: Timestamp

#### Review
- `product`: ForeignKey to Product
- `user`: ForeignKey to User
- `rating`: Integer (1-5)
- `comment`: TextField
- `created_at`, `updated_at`: Timestamps

**Constraints:**
- One review per user per product (unique_together)

#### StoreSettings (Singleton)
- `shipping_fee`: DecimalField
- `tax_rate`: DecimalField (percentage)
- `updated_at`: Timestamp

### Order Models (`orders/models.py`)

#### Order
- `user`: ForeignKey to User
- `status`: CharField (pending, paid, shipped, delivered, cancelled)
- `total_amount`: DecimalField
- `full_name`: Shipping name
- `phone`: Contact phone
- `city`: Shipping city
- `address_line1`: Primary address
- `address_line2`: Secondary address (optional)
- `created_at`, `updated_at`: Timestamps

#### OrderItem
- `order`: ForeignKey to Order
- `product`: ForeignKey to Product
- `quantity`: PositiveIntegerField
- `unit_price`: DecimalField (price at time of order)

**Properties:**
- `subtotal`: Calculated quantity × unit_price

---

## 🔌 API Endpoints

### Authentication (`/api/auth/`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/register` | Register new user | No |
| POST | `/login` | Login user | No |
| GET | `/me` | Get current user | Yes |
| PATCH | `/me` | Update user profile | Yes |

### Products (`/api/products/`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | List products (with filters) | No |
| GET | `/<slug>/` | Get product by slug | No |
| GET | `/categories/` | List all categories | No |
| GET | `/materials/` | List all materials | No |
| GET | `/colors/` | List all colors | No |
| GET | `/featured/` | Get featured products | No |
| GET | `/reviews/` | List reviews | No |
| POST | `/reviews/` | Create review | Yes |
| PATCH | `/reviews/<id>/` | Update review | Yes |
| DELETE | `/reviews/<id>/` | Delete review | Yes |

**Query Parameters for Product List:**
- `search`: Search term
- `category`: Filter by category slug
- `material`: Filter by material slug
- `color`: Filter by color slug
- `min_price`: Minimum price
- `max_price`: Maximum price
- `ordering`: Sort field (e.g., `price`, `-created_at`)
- `page`: Page number (pagination)

### Orders (`/api/orders/`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/` | Create new order | Yes |
| GET | `/` | List user orders | Yes |
| GET | `/<id>/` | Get order details | Yes |
| GET | `/<id>/download_invoice/` | Download PDF invoice | Yes |

### Admin (`/api/admin/`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/stats` | Analytics dashboard data | Admin |
| GET | `/products/` | List all products | Admin |
| POST | `/products/` | Create product | Admin |
| PUT | `/products/<id>/` | Update product | Admin |
| DELETE | `/products/<id>/` | Delete product | Admin |
| POST | `/products/<id>/upload_image/` | Upload product image | Admin |
| DELETE | `/products/<id>/delete_image/` | Delete product image | Admin |
| GET | `/orders/` | List all orders | Admin |
| PATCH | `/orders/<id>/update_status/` | Update order status | Admin |
| GET | `/orders/<id>/download_invoice/` | Download invoice | Admin |
| GET | `/reviews/all/` | List all reviews | Admin |
| GET | `/categories/` | List categories | Admin |
| POST | `/categories/` | Create category | Admin |
| PUT | `/categories/<id>/` | Update category | Admin |
| DELETE | `/categories/<id>/` | Delete category | Admin |
| GET | `/materials/` | List materials | Admin |
| POST | `/materials/` | Create material | Admin |
| PUT | `/materials/<id>/` | Update material | Admin |
| DELETE | `/materials/<id>/` | Delete material | Admin |
| GET | `/colors/` | List colors | Admin |
| POST | `/colors/` | Create color | Admin |
| PUT | `/colors/<id>/` | Update color | Admin |
| DELETE | `/colors/<id>/` | Delete color | Admin |
| GET | `/settings/` | Get store settings | Admin |
| PUT | `/settings/1/` | Update store settings | Admin |

---

## 🎨 Frontend Structure

### Pages (App Router)

#### Public Pages

- **`/`** (Home): Featured products carousel + product grid
- **`/products`**: Product listing with filters
- **`/products/[slug]`**: Product detail page with reviews
- **`/about`**: About page
- **`/auth/login`**: Login page
- **`/auth/register`**: Registration page

#### Authenticated Pages

- **`/cart`**: Shopping cart
- **`/checkout`**: Checkout form
- **`/account`**: User profile and order history
- **`/orders/[id]`**: Order details with invoice download
- **`/favorites`**: Saved favorite products

#### Admin Pages

- **`/admin`**: Admin dashboard with analytics
- **`/admin/products`**: Product management (CRUD)
- **`/admin/orders`**: Order management
- **`/admin/reviews`**: Review moderation
- **`/admin/settings`**: Store settings

### Components

#### Layout Components
- **Header**: Navigation bar with cart, user menu, theme toggle
- **Footer**: Site footer with links and social media

#### Home Components
- **FeaturedCarousel**: Hero section with featured products
- **HomeProducts**: Product grid for homepage

#### Product Components
- **ProductCard**: Reusable product card component
- **ProductFilters**: Filter sidebar (category, material, color, price)
- **ProductGallery**: Image gallery with zoom

#### UI Components
- **Button**: Reusable button with variants
- **ThemeProvider**: Theme context provider
- **ThemeToggle**: Dark/light mode switcher

---

## 🗂️ State Management

The frontend uses **Zustand** for state management with persistence:

### Auth Store (`stores/authStore.ts`)
- User authentication state
- Token management
- User profile data
- Login/logout functions

### Cart Store (`stores/cartStore.ts`)
- Cart items array
- Add/remove items
- Update quantities
- Calculate totals
- **Persisted to localStorage**

### Favorite Store (`stores/favoriteStore.ts`)
- Favorite products list
- Add/remove favorites
- **Persisted to localStorage**

### Product Store (`stores/productStore.ts`)
- Product data caching
- Categories, materials, colors
- Featured products
- Product fetching functions

### Theme Store (`stores/themeStore.ts`)
- Current theme (light/dark)
- Theme toggle function
- **Persisted to localStorage**

---

## 🚀 Setup & Installation

### Prerequisites

- **Python 3.11+**
- **Node.js 18+**
- **pip** (Python package manager)
- **npm** or **yarn**

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # Mac/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Create environment file:**
   ```bash
   # Copy .env.example to .env (if exists)
   # Or create .env with:
   SECRET_KEY=your-secret-key-here
   DEBUG=True
   CORS_ALLOWED_ORIGINS=http://localhost:3000
   ```

5. **Run migrations:**
   ```bash
   python manage.py migrate
   ```

6. **Create superuser (optional):**
   ```bash
   python manage.py createsuperuser
   ```

7. **Seed products (optional):**
   ```bash
   python manage.py seed_products
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**
   ```bash
   # Create .env.local with:
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

---

## ▶️ Running the Application

### Start Backend Server

```bash
cd backend
venv\Scripts\activate  # Windows
# or
source venv/bin/activate  # Mac/Linux

python manage.py runserver
```

Backend will be available at: **http://localhost:8000**

### Start Frontend Server

```bash
cd frontend
npm run dev
```

Frontend will be available at: **http://localhost:3000**

### Run Both Servers

You can run both servers in separate terminal windows, or use a process manager like `concurrently`:

```bash
# Install concurrently globally
npm install -g concurrently

# From project root
concurrently "cd backend && python manage.py runserver" "cd frontend && npm run dev"
```

---

## 🚢 Deployment

### Backend Deployment (Railway/Heroku)

1. **Set environment variables:**
   - `SECRET_KEY`: Django secret key
   - `DEBUG`: `False` (production)
   - `DATABASE_URL`: PostgreSQL connection string
   - `CORS_ALLOWED_ORIGINS`: Frontend URL
   - `TWILIO_ACCOUNT_SID`: Twilio account SID (optional)
   - `TWILIO_AUTH_TOKEN`: Twilio auth token (optional)
   - `TWILIO_WHATSAPP_FROM`: Twilio WhatsApp number (optional)
   - `ADMIN_WHATSAPP_NUMBER`: Admin WhatsApp number (optional)

2. **Run migrations:**
   ```bash
   python manage.py migrate
   ```

3. **Collect static files:**
   ```bash
   python manage.py collectstatic
   ```

### Frontend Deployment (Vercel/Netlify)

1. **Set environment variables:**
   - `NEXT_PUBLIC_API_URL`: Backend API URL

2. **Build and deploy:**
   ```bash
   npm run build
   ```

---

## 🔑 Key Functionalities

### 1. Authentication Flow

1. User registers with username, email, password
2. Backend creates user and returns JWT tokens
3. Frontend stores tokens in localStorage
4. Tokens are sent with every authenticated request
5. Tokens expire after 1 day (access) or 7 days (refresh)

### 2. Product Filtering

- **Search**: Full-text search on product name/description
- **Category**: Filter by product category
- **Material**: Filter by material type
- **Color**: Filter by color
- **Price Range**: Min/max price filters
- **Sorting**: By price, date, name (ascending/descending)
- **Pagination**: 12 products per page

### 3. Shopping Cart

- Items stored in Zustand store with localStorage persistence
- Stock validation before adding items
- Real-time total calculation
- Quantity updates with stock limits
- Cart persists across browser sessions

### 4. Order Processing

1. User adds items to cart
2. Proceeds to checkout
3. Enters shipping information
4. Backend calculates:
   - Subtotal (sum of items)
   - Tax (based on store settings)
   - Shipping fee (from store settings)
   - Total amount
5. Order is created with status "pending"
6. WhatsApp notification sent to admin (if configured)
7. User receives order confirmation
8. Admin can update order status

### 5. Invoice Generation

- PDF invoices generated using Reportlab
- Includes:
  - Order details
  - Customer information
  - Itemized list
  - Tax and shipping
  - Total amount
- Downloadable from order detail page

### 6. WhatsApp Notifications

- Automatic notifications when orders are created
- Sent to admin WhatsApp number via Twilio
- Includes order summary and customer details
- Requires Twilio account setup

### 7. Admin Analytics

- **Total Sales**: Sum of all completed orders
- **Total Orders**: Count of all orders
- **Recent Orders**: Orders in last 7/30 days
- **Average Order Value**: Mean order amount
- **Best Selling Products**: Top 10 by quantity sold
- **Sales Trends**: Daily sales for last 30 days
- **Order Status Distribution**: Count by status

### 8. Product Reviews

- Users can rate products (1-5 stars)
- Optional text comments
- One review per user per product
- Reviews visible on product detail pages
- Admin can view all reviews

### 9. Image Management

- Multiple images per product
- Primary image designation
- Image upload via admin panel
- Images stored in `backend/media/products/`
- Served via Django media URLs

### 10. Theme System

- Dark/light mode toggle
- Theme preference persisted in localStorage
- Applied globally via Tailwind CSS classes
- Smooth transitions between themes

---

## 📝 Environment Variables

### Backend (.env)

```env
SECRET_KEY=your-django-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3  # or PostgreSQL URL
CORS_ALLOWED_ORIGINS=http://localhost:3000

# Optional: Twilio WhatsApp
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
ADMIN_WHATSAPP_NUMBER=+1234567890
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 🧪 Testing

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

### API Testing

Import `API_COLLECTION.json` into Postman or Insomnia for complete API testing.

---

## 🐛 Troubleshooting

### CORS Errors

Ensure `CORS_ALLOWED_ORIGINS` in backend `.env` includes your frontend URL.

### Database Issues

```bash
python manage.py makemigrations
python manage.py migrate
```

### Frontend Build Errors

```bash
cd frontend
rm -rf .next node_modules
npm install
npm run build
```

### Image Upload Issues

Ensure `backend/media/products/` directory exists and has write permissions.

### Port Already in Use

```bash
# Windows: Find and kill process on port 3000 or 8000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

## 📚 Additional Resources

- **Django Documentation**: https://docs.djangoproject.com/
- **Django REST Framework**: https://www.django-rest-framework.org/
- **Next.js Documentation**: https://nextjs.org/docs
- **Zustand Documentation**: https://zustand-demo.pmnd.rs/
- **Tailwind CSS**: https://tailwindcss.com/docs

---

## 📄 License

MIT License

---

## 👥 Contributing

This is a private project. For questions or issues, please contact the project maintainer.

---

**Last Updated**: 2024
**Version**: 1.0.0

