# Workspace

## Overview

Hotel Booking Website — a full-stack application built with React + Vite (frontend) and Express + Node.js (backend), using PostgreSQL for data persistence.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 18 + Vite + Tailwind CSS + shadcn/ui + React Query + Wouter
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Features

- **Homepage**: Hero section with search, featured rooms, amenities highlights, hotel stats
- **Rooms Listing**: Filterable grid (type, price, capacity, availability dates)
- **Room Detail**: Image gallery, description, amenities, availability check, booking form
- **Bookings**: Guest lookup by email, booking management, cancel functionality
- **Booking Confirmation**: Success page with confirmation code
- **Admin Dashboard**: Stats overview, rooms management (CRUD), bookings management (status updates)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── hotel-booking/      # React + Vite frontend (at /)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── rooms.ts    # Rooms table
│           └── bookings.ts # Bookings table
├── scripts/
│   └── src/seed.ts         # Database seeder (8 sample rooms, 2 bookings)
```

## Database Schema

### rooms
- id, name, type (standard/deluxe/suite/penthouse), description
- pricePerNight, capacity, size, floor
- imageUrl, images[], amenities[]
- isAvailable, rating, reviewCount, createdAt

### bookings
- id, roomId (FK → rooms), guestName, guestEmail, guestPhone
- checkIn, checkOut, nights, adults, children
- totalPrice, status (pending/confirmed/checked_in/checked_out/cancelled)
- specialRequests, confirmationCode, createdAt

## API Routes

- `GET/POST /api/rooms` — list / create rooms
- `GET/PUT/DELETE /api/rooms/:id` — room CRUD
- `GET /api/rooms/:id/availability?checkIn=&checkOut=` — availability check
- `GET/POST /api/bookings` — list / create bookings
- `GET/PUT /api/bookings/:id` — booking detail / update
- `POST /api/bookings/:id/cancel` — cancel booking
- `GET /api/amenities` — list amenities
- `GET /api/stats` — hotel statistics
- `GET /api/healthz` — health check

## Development Commands

```bash
# Start frontend dev server
pnpm --filter @workspace/hotel-booking run dev

# Start API server
pnpm --filter @workspace/api-server run dev

# Push DB schema changes
pnpm --filter @workspace/db run push

# Seed database
pnpm --filter @workspace/scripts run seed

# Run codegen after OpenAPI spec changes
pnpm --filter @workspace/api-spec run codegen
```
