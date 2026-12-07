# Restaurant Menu API

A small REST API for restaurants to manage their menus and menu items. Each
restaurant (org) has users who log in with email and password and manage the
org's menus and items.

Built with NestJS, Prisma and PostgreSQL.

## Requirements

- Node.js 22+
- Docker (for the local Postgres database)

## Setup

```bash
cp .env.example .env
docker compose up -d
npm install
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

The API runs on `http://localhost:3000` (configurable with `PORT`).

With the server running, print a ready-to-use token for each seeded org:

```bash
npm run tokens
```

The output contains `export` lines you can paste into your shell, e.g.:

```bash
curl -H "Authorization: Bearer $LAGOON_TOKEN" http://localhost:3000/items
```

### Seeded accounts

| Org           | Email              | Password    |
| ------------- | ------------------ | ----------- |
| Lagoon Bistro | owner@lagoon.test  | password123 |
| Hilltop Grill | owner@hilltop.test | password123 |

## Endpoints

All endpoints except login require an `Authorization: Bearer <token>` header.
Prices are in minor units (e.g. `1250` = 12.50).

### Auth

| Method | Path          | Body                  | Description          |
| ------ | ------------- | --------------------- | -------------------- |
| POST   | `/auth/login` | `{ email, password }` | Returns `{ accessToken }` |

### Menus

| Method | Path         | Description                   |
| ------ | ------------ | ----------------------------- |
| GET    | `/menus`     | List your org's menus         |
| GET    | `/menus/:id` | Get a menu with its items     |

### Items

| Method | Path              | Body                                                | Description              |
| ------ | ----------------- | --------------------------------------------------- | ------------------------ |
| GET    | `/items`          |                                                     | List your org's items    |
| GET    | `/items/:id`      |                                                     | Get an item              |
| POST   | `/items`          | `{ name, description?, priceMinor, menuId }`        | Create an item           |
| PATCH  | `/items/:id`      | `{ name?, description?, priceMinor?, isAvailable? }`| Update an item           |
| DELETE | `/items/:id`      |                                                     | Delete an item           |
| PATCH  | `/items/:id/move` | `{ menuId }`                                        | Move an item to a menu   |

## Scripts

| Command             | Description                          |
| ------------------- | ------------------------------------ |
| `npm run start:dev` | Start the API in watch mode          |
| `npm run build`     | Compile to `dist/`                   |
| `npm run test:e2e`  | Run e2e tests (reseeds the database) |
| `npm run tokens`    | Print JWTs and sample ids            |
| `npx prisma db seed`| Reset and seed the database          |

## License

MIT
