# Inventory & Order Management System

A simplified, production-style Inventory & Order Management System for managing
products, customers, orders, and inventory tracking.

- **Backend:** Python · FastAPI · SQLAlchemy
- **Frontend:** React · Vite · React Router
- **Database:** PostgreSQL
- **Infrastructure:** Docker · Docker Compose · Nginx

## Features

- Product catalog with unique SKUs, pricing, and live stock levels
- Customer directory with unique email addresses
- Order placement with multi-line items
- Inventory validation — orders are rejected when stock is insufficient
- Automatic stock reduction when an order is placed
- Dashboard with revenue, counts, recent orders, and low/out-of-stock alerts
- Responsive UI that works on desktop and mobile

## Business Rules

| Rule | Where it is enforced |
| --- | --- |
| Product SKUs must be unique | `backend/app/routers/products.py` + DB unique constraint |
| Customer emails must be unique | `backend/app/routers/customers.py` + DB unique constraint |
| Order quantity cannot exceed available stock | `backend/app/routers/orders.py` |
| Stock is reduced atomically when an order is placed | `backend/app/routers/orders.py` |
| A product/customer with existing orders cannot be deleted | respective routers |

## Project Structure

```
.
├── backend/            FastAPI application
│   └── app/
│       ├── config.py       environment-driven settings
│       ├── database.py     SQLAlchemy engine & session
│       ├── models.py       ORM models
│       ├── schemas.py      Pydantic schemas
│       └── routers/        products, customers, orders endpoints
├── frontend/           React + Vite single-page app
│   └── src/
│       ├── pages/          Dashboard, Products, Customers, Orders
│       └── components/     Modal, Toast
├── docker-compose.yml  db + backend + frontend
└── .env.example        configuration template
```

## Running with Docker (recommended)

```bash
cp .env.example .env        # adjust credentials as needed
docker compose up --build
```

| Service | URL |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API docs (Swagger) | http://localhost:8000/docs |

Tear down with `docker compose down` (add `-v` to also remove the database volume).

## Running locally without Docker

**Backend**

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export DATABASE_URL=postgresql+psycopg2://inventory:inventory@localhost:5432/inventory
uvicorn app.main:app --reload
```

**Frontend**

```bash
cd frontend
npm install
echo "VITE_API_BASE_URL=http://localhost:8000" > .env
npm run dev
```

## Configuration

All configuration is supplied through environment variables — no credentials are
hardcoded. See `.env.example` for the full list.

| Variable | Description |
| --- | --- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | database credentials |
| `DATABASE_URL` | backend connection string |
| `CORS_ORIGINS` | comma-separated allowed origins |
| `VITE_API_BASE_URL` | backend URL the frontend calls |

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| GET/POST | `/api/products` | list / create products |
| PATCH/DELETE | `/api/products/{id}` | update / delete a product |
| GET/POST | `/api/customers` | list / create customers |
| PATCH/DELETE | `/api/customers/{id}` | update / delete a customer |
| GET/POST | `/api/orders` | list / create orders |
| GET | `/api/orders/{id}` | order detail |
| GET | `/api/health` | health check |
