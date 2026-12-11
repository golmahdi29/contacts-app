# Contacts App

A Persian-first (RTL) contact management system built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, and **Microsoft SQL Server**.

[فارسی](README.fa.md) · [Features](#features) · [Getting Started](#getting-started) · [API](#api-reference)

![Next.js](https://img.shields.io/badge/Next.js-16.5.1-000000?logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19.3.1-087EA4?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?logo=tailwindcss&logoColor=white)
![SQL Server](https://img.shields.io/badge/Microsoft_SQL_Server-2019+-CC2927?logo=microsoftsqlserver&logoColor=white)
![Vitest](https://img.shields.io/badge/Tested_with-Vitest-6E9F18?logo=vitest&logoColor=white)

---

## Demo

### Dashboard

<img src="public/screenshot/screencapture-localhost-3000-2026-12-11-19_15_47.png" alt="Dashboard with contact statistics, latest contacts, and quick actions" width="100%" />

### Add Contact

<img src="public/screenshot/screencapture-localhost-3000-contacts-new-2026-12-11-19_15_59.png" alt="Add contact form with Persian validation" width="100%" />

> Screenshots were captured using the seeded demo data.

---

## Features

- Full contact CRUD: create, list, edit, delete, and search
- Persian RTL interface with the self-hosted **Vazirmatn** variable font
- Responsive layout for desktop, tablet, and mobile
- Client-side and server-side validation for names, phone numbers, emails, and field lengths
- Iranian phone number normalization (`+98`, `0098`, Persian/Arabic digits)
- Duplicate phone protection at both the service layer and database level
- Search across names, phone numbers, email, address, and description
- N-Layer architecture with Dependency Injection and SOLID boundaries
- Parameterized SQL queries and `NVARCHAR` columns for full Persian support
- Centralized database error handling without exposing credentials
- Toast notifications, confirmation dialogs, and loading/empty/error states
- Unit tests for the business layer using a mocked repository

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Route Handlers) |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript 5 |
| Forms | React Hook Form |
| Database | Microsoft SQL Server 2019+ |
| Data access | `node-mssql` (`mssql` + `msnodesqlv8`) |
| Testing | Vitest |
| Font | `@fontsource-variable/vazirmatn` |

---

## Architecture

The project follows a lightweight N-Layer architecture. Dependencies point inward, and the business layer only knows interfaces.

```
Presentation (src/app, src/components)
        ↓
API Layer (Route Handlers)
        ↓
IContactService → ContactService (Business)
        ↓
IContactRepository → SqlContactRepository (Data)
        ↓
Microsoft SQL Server
```

`src/lib/container.ts` is the composition root. It is the only place where the concrete `SqlContactRepository` is wired into `ContactService`.

### Project Structure

```
src/
├─ app/                        # Presentation + API
│  ├─ api/contacts/            # Route Handlers
│  ├─ contacts/                # List, add, edit, delete pages
│  └─ search/                  # Search page
├─ application/                # ContactService + unit tests
├─ domain/                     # Models, errors, validation, interfaces
├─ infrastructure/             # SQL Server pool + repository
├─ components/                 # Reusable UI and screens
└─ lib/                        # HTTP client, formatting, DI container
database/
└─ schema.sql                  # Idempotent table + index creation
scripts/
├─ db.mjs                      # Shared database helpers
├─ init-db.mjs                 # Creates the database and schema
└─ seed-db.mjs                 # Inserts optional Persian sample data
```

---

## Getting Started

### Prerequisites

- Node.js 22 or 24
- Microsoft SQL Server 2016 or newer
- One of the following authentication setups:
  - **Windows Authentication** — requires an ODBC driver such as `SQL Server Native Client 11.0` or `ODBC Driver 17/18 for SQL Server`
  - **SQL Server Authentication** — requires a SQL login and password

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
# Windows
copy .env.example .env.local

# macOS / Linux
cp .env.example .env.local
```

Then update `.env.local` for your SQL Server instance.

### 3. Create the database and table

```bash
npm run db:init
```

### 4. (Optional) Insert Persian sample data

```bash
npm run db:seed
```

Seeding is skipped automatically when the `Contacts` table already has rows.

### 5. Start the development server

```bash
npm run dev
```

Open <http://localhost:3000>.

---

## Environment Variables

All variables are read on the server only. They are never sent to the browser. `.env.local` is ignored by Git.

| Variable | Default | Description |
| --- | --- | --- |
| `DB_AUTH_MODE` | `windows` | `windows` or `sql` |
| `DB_SERVER` | `.` | SQL Server host or instance name |
| `DB_NAME` | `ContactsDb` | Database name |
| `DB_DRIVER` | `SQL Server Native Client 11.0` | ODBC driver used by Windows Authentication |
| `DB_USER` | — | SQL login (only for `DB_AUTH_MODE=sql`) |
| `DB_PASSWORD` | — | SQL password (only for `DB_AUTH_MODE=sql`) |
| `DB_PORT` | — | Optional custom port for SQL Authentication |
| `DB_ENCRYPT` | `false` | Enable connection encryption |
| `DB_TRUST_SERVER_CERTIFICATE` | `true` | Trust the server certificate |
| `DB_CONNECTION_TIMEOUT_MS` | `15000` | Connection timeout |
| `DB_REQUEST_TIMEOUT_MS` | `15000` | Query request timeout |
| `DB_POOL_MAX` | `10` | Maximum pool size |
| `DB_POOL_MIN` | `0` | Minimum pool size |

### Windows Authentication example

```env
DB_AUTH_MODE=windows
DB_SERVER=.
DB_DRIVER=SQL Server Native Client 11.0
DB_NAME=ContactsDb
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true
```

### SQL Server Authentication example

```env
DB_AUTH_MODE=sql
DB_SERVER=localhost
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=YourStrongPassword!
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=true
```

---

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/contacts` | List all contacts |
| `POST` | `/api/contacts` | Create a contact |
| `GET` | `/api/contacts/[id]` | Get one contact |
| `PUT` | `/api/contacts/[id]` | Update a contact |
| `DELETE` | `/api/contacts/[id]` | Delete a contact |
| `GET` | `/api/contacts/search?q=...` | Search contacts |

### Success response

```json
{
  "data": {
    "contactId": 1,
    "firstName": "علی",
    "lastName": "رضایی",
    "phoneNumber": "09121234567",
    "alternativePhone": "02188776655",
    "email": "ali.rezaei@example.com",
    "address": "تهران، خیابان ولیعصر",
    "description": "مدیر فنی"
  }
}
```

### Error response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "اطلاعات وارد شده معتبر نیست.",
    "fieldErrors": {
      "phoneNumber": "شماره تلفن معتبر نیست."
    }
  }
}
```

### Error codes

| Code | HTTP status | Meaning |
| --- | --- | --- |
| `VALIDATION_ERROR` | `400` | Invalid or missing fields |
| `DUPLICATE_PHONE` | `409` | Phone number already exists |
| `NOT_FOUND` | `404` | Contact does not exist |
| `DATABASE_UNAVAILABLE` | `503` | Database connection failed |
| `DATABASE_ERROR` | `500` | Unexpected database error |
| `INTERNAL_ERROR` | `500` | Unexpected application error |

### Create contact example

```bash
curl -X POST http://localhost:3000/api/contacts \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "سارا",
    "lastName": "محمدی",
    "phoneNumber": "09351234568",
    "email": "sara@example.com"
  }'
```

---

## Database Schema

Table `dbo.Contacts`:

| Column | Type | Notes |
| --- | --- | --- |
| `ContactId` | `INT IDENTITY` | Primary key |
| `FirstName` | `NVARCHAR(100)` | Required |
| `LastName` | `NVARCHAR(100)` | Optional |
| `PhoneNumber` | `NVARCHAR(20)` | Required, unique |
| `AlternativePhone` | `NVARCHAR(20)` | Optional |
| `Email` | `NVARCHAR(200)` | Optional |
| `Address` | `NVARCHAR(500)` | Optional |
| `Description` | `NVARCHAR(1000)` | Optional |

Indexes and constraints:

- `PK_Contacts` — primary key on `ContactId`
- `UQ_Contacts_PhoneNumber` — unique constraint on `PhoneNumber`
- `IX_Contacts_Name` — index on `LastName, FirstName`

The schema script is idempotent and does not modify other databases.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run db:init` | Create the database, table, and indexes |
| `npm run db:seed` | Insert Persian sample contacts |

---

## Testing

The `ContactService` unit tests use a mocked `IContactRepository` and cover:

- Valid creation with trimming, digit normalization, and phone normalization
- Required first name and phone number
- Invalid phone number and email
- Alternative phone equal to the main phone
- Duplicate phone numbers
- Update success and missing contacts
- Delete success and missing contacts
- Empty and valid search queries

```bash
npm test
```

Result: **18 tests passed**.

---

## Production Build

```bash
npm run build
npm start
```

The app builds with Cache Components enabled. API routes are dynamic, while the static pages are prerendered.

---

## Troubleshooting

### `Data source name not found` / ODBC driver missing

Install an ODBC driver for SQL Server, or set `DB_DRIVER` to an installed driver name:

```env
DB_DRIVER=ODBC Driver 17 for SQL Server
```

### `Login failed` with Windows Authentication

- Confirm the app process runs under a Windows user that can access SQL Server.
- Ensure TCP/IP or named pipes are enabled for the target instance.
- Check `DB_SERVER` (`.` for the default local instance).

### Port 3000 is already in use

Stop the existing process, or start Next.js on another port:

```bash
npm run dev -- -p 3001
```

---

## Acknowledgements

- [Next.js](https://nextjs.org/)
- [Microsoft SQL Server](https://www.microsoft.com/sql-server)
- [node-mssql](https://github.com/tediousjs/node-mssql)
- [Vazirmatn](https://github.com/rastikerdar/vazirmatn) — Persian variable font
