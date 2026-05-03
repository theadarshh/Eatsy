# 🍽️ Eatsy — Eat Easy, Live Happy

A production-ready, full-stack food delivery platform built with **Spring Boot** (backend) and **React + Vite** (frontend), inspired by Swiggy and Zomato.

---

## 📐 Architecture Overview

```
Eatsy/
├── backend/        ← Spring Boot REST API (Port 8080)
│   └── src/main/java/com/eatsy/
│       ├── config/         SecurityConfig, AppConfig
│       ├── controller/     REST API controllers
│       ├── dto/            Request/Response DTOs
│       ├── entity/         JPA Entities
│       ├── enums/          UserRole, OrderStatus, etc.
│       ├── exception/      Global exception handler
│       ├── repository/     Spring Data JPA repos
│       ├── security/       JWT Filter + UserDetailsService
│       └── service/impl/   Business logic services
│
└── frontend/       ← React + Vite app (Port 5173)
    └── src/
        ├── api/            Axios instance + service calls
        ├── components/     Reusable UI components
        ├── pages/          All page components
        ├── redux/slices/   State management
        └── store/          Redux store
```

---

## 🚀 Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18, Vite, Redux Toolkit, Axios|
| Backend     | Spring Boot 3.2, Spring Security    |
| Database    | MySQL 8                             |
| ORM         | Hibernate / JPA                     |
| Auth        | JWT (jjwt 0.12)                     |
| Payment     | Razorpay SDK                        |
| Styling     | Plain CSS + CSS Modules             |

---

## ⚙️ Prerequisites

- Java 17+
- Maven 3.8+
- Node.js 18+
- MySQL 8+

---

## 🛠️ Setup & Run

### 1. Database

```sql
-- Create database (Spring Boot auto-creates tables via ddl-auto=update)
CREATE DATABASE eatsy_db;

-- Optional: run schema.sql for initial seed data
mysql -u root -p eatsy_db < backend/src/main/resources/schema.sql
```

### 2. Backend

```bash
cd backend

# Update DB credentials in src/main/resources/application.yml
# spring.datasource.username / password

# Run
mvn spring-boot:run
# API available at: http://localhost:8080/api
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
# App available at: http://localhost:5173
```

---

## 🔐 Demo Accounts

| Role               | Email                   | Password    |
|--------------------|-------------------------|-------------|
| Admin              | admin@eatsy.com         | admin123    |
| Customer           | john@example.com        | password123 |
| Restaurant Owner   | owner@eatsy.com         | password123 |
| Delivery Partner   | raju@eatsy.com          | password123 |

> **Note:** The seed data bcrypt hash corresponds to `password123`

---

## 🗺️ API Reference

### Auth
| Method | Endpoint            | Description         |
|--------|---------------------|---------------------|
| POST   | /api/auth/register  | Register new user   |
| POST   | /api/auth/login     | Login & get JWT     |

### Restaurants (Public)
| Method | Endpoint                      | Description            |
|--------|-------------------------------|------------------------|
| GET    | /api/restaurants              | List / search          |
| GET    | /api/restaurants/{id}         | Get by ID              |
| POST   | /api/restaurants              | Create (Owner)         |
| PUT    | /api/restaurants/{id}         | Update (Owner)         |
| GET    | /api/restaurants/my           | Owner's restaurant     |
| PATCH  | /api/restaurants/{id}/toggle-open | Open/close       |

### Menu (Public reads)
| Method | Endpoint                          | Description        |
|--------|-----------------------------------|--------------------|
| GET    | /api/menu/restaurant/{id}         | Get menu           |
| POST   | /api/menu/restaurant/{id}         | Add item (Owner)   |
| PUT    | /api/menu/{id}                    | Update (Owner)     |
| DELETE | /api/menu/{id}                    | Delete (Owner)     |

### Cart (Customer only)
| Method | Endpoint          | Description        |
|--------|-------------------|--------------------|
| GET    | /api/cart         | Get cart           |
| POST   | /api/cart/add     | Add item           |
| PUT    | /api/cart/item/{id}| Update quantity   |
| DELETE | /api/cart/clear   | Clear cart         |

### Orders
| Method | Endpoint                | Description              |
|--------|-------------------------|--------------------------|
| POST   | /api/orders             | Place order (Customer)   |
| GET    | /api/orders             | My orders (Customer)     |
| GET    | /api/orders/{id}        | Get order                |
| PATCH  | /api/orders/{id}/cancel | Cancel (Customer)        |
| PATCH  | /api/orders/{id}/status | Update status            |
| GET    | /api/orders/my-deliveries| Delivery partner orders |

### Admin
| Method | Endpoint                             | Description         |
|--------|--------------------------------------|---------------------|
| GET    | /api/admin/stats                     | Dashboard stats     |
| GET    | /api/admin/users                     | All users           |
| GET    | /api/admin/orders                    | All orders          |
| GET    | /api/admin/restaurants               | All restaurants     |
| PATCH  | /api/admin/orders/{id}/assign/{pid}  | Assign delivery     |

---

## 🌐 Frontend Routes

| Route                        | Access         | Description            |
|------------------------------|----------------|------------------------|
| `/`                          | Public         | Home / restaurant list |
| `/restaurant/:id`            | Public         | Menu + add to cart     |
| `/cart`                      | Customer       | Cart page              |
| `/checkout`                  | Customer       | Checkout               |
| `/order/:id/track`           | Customer       | Order tracking         |
| `/orders`                    | Customer       | Order history          |
| `/restaurant-dashboard`      | Owner          | Dashboard              |
| `/restaurant-dashboard/menu` | Owner          | Manage menu            |
| `/restaurant-dashboard/orders`| Owner         | Manage orders          |
| `/restaurant-dashboard/setup`| Owner          | Restaurant setup       |
| `/delivery-dashboard`        | Delivery       | Deliveries             |
| `/admin`                     | Admin          | Admin dashboard        |
| `/admin/users`               | Admin          | User management        |
| `/admin/restaurants`         | Admin          | Restaurant management  |
| `/admin/orders`              | Admin          | Order management       |

---

## 💳 Razorpay Integration

1. Create a free test account at [razorpay.com](https://razorpay.com)
2. Get your `key_id` and `key_secret`
3. Update `backend/src/main/resources/application.yml`:
   ```yaml
   razorpay:
     key-id: rzp_test_YOUR_KEY_ID
     key-secret: YOUR_KEY_SECRET
   ```
4. Update `frontend/src/pages/customer/CheckoutPage.jsx`:
   ```js
   key: 'rzp_test_YOUR_KEY_ID',
   ```

---

## 🔄 Order Flow

```
Customer places order
      ↓
PLACED → Restaurant confirms → CONFIRMED
      ↓
CONFIRMED → Restaurant starts cooking → PREPARING
      ↓
PREPARING → Admin assigns delivery partner → OUT_FOR_DELIVERY
      ↓
OUT_FOR_DELIVERY → Delivery partner delivers → DELIVERED ✅
```

---

## 🏗️ Building for Production

```bash
# Backend JAR
cd backend && mvn clean package -DskipTests
java -jar target/eatsy-backend-1.0.0.jar

# Frontend build
cd frontend && npm run build
# Serve dist/ folder via Nginx or serve
npx serve dist
```

---

## 📌 Known Improvements for Production

- [ ] Email notifications (Spring Mail)
- [ ] Image upload to S3/Cloudinary
- [ ] Redis caching for restaurant listings
- [ ] WebSocket for real-time order tracking
- [ ] Rate limiting on auth endpoints
- [ ] Docker + docker-compose setup
- [ ] Refresh token rotation
- [ ] Comprehensive unit/integration tests
