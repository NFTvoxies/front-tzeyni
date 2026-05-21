# Tzeyni Backend Architecture — Actual Implementation

> Updated to reflect the real Rails API as discovered during frontend integration.
> Sections marked **[PLANNED]** describe intended future endpoints not yet verified against the backend.

---

## Table of Contents
1. [System Overview](#system-overview)
2. [Authentication & Roles](#authentication--roles)
3. [Database Models](#database-models)
4. [API Endpoints](#api-endpoints)
5. [Frontend Integration](#frontend-integration)
6. [Planned Features](#planned-features)

---

## System Overview

**Tzeyni** is a beauty services marketplace connecting clients with professionals for at-home and in-boutique services in Morocco.

| Role (backend enum) | Frontend label | Description |
|---------------------|---------------|-------------|
| `super_manager` (0) | `professional` | Salon owner — can create a ProAccount and manage services |
| `manager` (1) | `professional` | Agent under a super_manager — maps to same frontend label |
| `client` (2) | `client` | End user who books services |
| `admin` (3) | `admin` | Platform administrator |

### Tech Stack
- **Framework**: Ruby on Rails (API mode), port 8000
- **Auth**: Devise + devise-jwt (JWT in `Authorization` response header)
- **Authorization**: Custom `authorize!` calls per controller
- **Database**: PostgreSQL
- **Background jobs**: Sidekiq + Redis

---

## Authentication & Roles

### Devise Endpoints (actual)

| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| POST | `/users` | Register new user | `user: { email, password, password_confirmation, first_name, last_name, sex, number }` + `role: { name }` |
| POST | `/users/sign_in` | Login | `user: { email, password }` |
| DELETE | `/users/sign_out` | Logout | — (Bearer token in header) |

**Registration role name**: send the frontend role name (`"client"` or `"professional"`). The `CreationAccountService` uses `FRONTEND_ROLE_MAP` to translate it to the correct backend enum:

```ruby
# config/initializers/role_mappings.rb
FRONTEND_ROLE_MAP = {
  'client'       => :client,
  'professional' => :super_manager
}.freeze
```

**Login response**: JWT is in the `Authorization: Bearer <token>` response header — NOT in the body.

```json
// POST /users/sign_in response body
{
  "message": "Logged in sucessfully.",
  "data": {
    "id": 5,
    "email": "user@example.com",
    "first_name": "Test",
    "last_name": "Pro",
    "sex": "man",
    "number": "0657463721",
    "role": {
      "name": "super_manager",
      "pro_account_id": null
    }
  }
}
```

`pro_account_id` is `null` when the professional has not yet created a ProAccount, and an integer ID once they have.

### Auth Flow

```
Register → POST /users (with role name "client" or "professional")
         → backend creates user with correct enum role
         → redirect to /auth/login?registered=true

Login    → POST /users/sign_in
         → JWT in Authorization header
         → NextAuth stores: { id, email, name, role (frontend label), accessToken, proAccountId }

Professional with proAccountId: null → /pro/onboarding
Professional with proAccountId set  → /pro/dashboard
```

No OTP verification step — backend does not implement it.

### Role Mapping (NextAuth)

```javascript
// Frontend ← Backend translation used in NextAuth authorize()
const BACKEND_TO_FRONTEND_ROLE = {
  client:        'client',
  super_manager: 'professional',
  manager:       'professional',
  admin:         'admin',
};
```

Cross-role login is blocked: if a `super_manager` tries to log in via the Client tab, NextAuth throws a localised French error and rejects the session.

---

## Database Models

### Users

```ruby
class User < ApplicationRecord
  # Devise modules: database_authenticatable, registerable, jwt_authenticatable
  has_one :role, dependent: :destroy

  # Fields: id, email, first_name, last_name, sex (enum: man/women),
  #         number (phone), created_at, updated_at
end
```

### Role

```ruby
class Role < ApplicationRecord
  belongs_to :user
  belongs_to :pro_account, optional: true

  enum :name, { super_manager: 0, manager: 1, client: 2, admin: 3 }

  # Fields: id, user_id, name (enum), pro_account_id (FK, nullable)
end
```

### ProAccount

```ruby
class ProAccount < ApplicationRecord
  has_many :services, dependent: :destroy

  belongs_to :parent_account,
             class_name: 'ProAccount',
             optional: true,
             inverse_of: :child_accounts

  has_many :child_accounts,
           class_name: 'ProAccount',
           foreign_key: :parent_account_id,
           dependent: :nullify,
           inverse_of: :parent_account

  enum :type_account, { parent: 0, child: 1 }
  enum :service_location, { home: 0, boutique: 1, both: 2 }

  # Required fields: country, phone_number, city, opens_at, closes_at,
  #                  service_location, name (unique), email (unique)
  # Optional fields: address, parent_account_id, link_instagram,
  #                  link_facebook, link_tiktok, type_account
end
```

`super_manager` registers with `type_account: "parent"`. After creation, `assign_pro_account_to_current_user` sets `role.pro_account_id` so the next login reflects the new salon.

### ProAccount — permitted params

```
name, email, city, country, phone_number, address,
opens_at, closes_at, service_location, type_account,
parent_account_id, link_instagram, link_facebook, link_tiktok
```

---

## API Endpoints

### Implemented & Verified

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/users` | ❌ | Register user |
| POST | `/users/sign_in` | ❌ | Login (JWT in response header) |
| DELETE | `/users/sign_out` | ✅ | Logout |
| GET | `/api/v1/pro_accounts` | ✅ | List all ProAccounts |
| POST | `/api/v1/pro_accounts` | ✅ (super_manager) | Create ProAccount |
| GET | `/api/v1/pro_accounts/:id` | ✅ | Show ProAccount |
| PATCH | `/api/v1/pro_accounts/:id` | ✅ | Update ProAccount |
| DELETE | `/api/v1/pro_accounts/:id` | ✅ | Delete ProAccount |

### Response Format (actual)

```json
// Success (create)
{ "message": "successfully created", "data": { ...record } }

// Success (update)
{ "mesage": "success full updated", "data": { ...record } }

// Error (validation)
{ "message": "failed to create", "data": { "field": ["message"] } }

// Error (unprocessable)
HTTP 422 with above body
```

Note: error bodies use `data` for the errors hash (not `errors` key).

---

## Frontend Integration

### Next.js ↔ Rails

- **Base URL**: `NEXT_PUBLIC_BACKEND_URL=http://localhost:8000`
- **Auth library**: NextAuth 4 with CredentialsProvider + JWT session strategy
- **Token storage**: JWT stored in NextAuth session as `session.user.accessToken`
- **Session shape**:
  ```javascript
  session.user = {
    id: String,
    email: String,
    name: String,           // "first_name last_name"
    role: String,           // "client" | "professional" | "admin"
    accessToken: String,    // raw JWT for API calls
    proAccountId: Number | null,
  }
  ```
- **Authenticated requests**: `Authorization: Bearer ${session.user.accessToken}`

### Middleware Protection (Next.js)

| Path prefix | Required role |
|-------------|--------------|
| `/dashboard/*`, `/bookings/*`, `/favorites/*` etc. | `client` |
| `/pro/*` | `professional` |
| `/admin/*` | `admin` |

### Session Update after ProAccount Creation

After `POST /api/v1/pro_accounts` succeeds, the frontend calls `useSession().update({ proAccountId: newId })` which triggers the NextAuth JWT callback (`trigger === "update"`) and patches the token in-place without requiring re-login.

---

## Planned Features

> The following endpoints and models are planned based on product requirements. They have **not** been verified against the backend.

### Client Bookings [PLANNED]

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/bookings` | Client's bookings |
| POST | `/api/v1/bookings` | Create booking |
| GET | `/api/v1/bookings/:id` | Booking details |
| PATCH | `/api/v1/bookings/:id/cancel` | Cancel booking |

### Professional Bookings [PLANNED]

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/pro/bookings` | Professional's bookings |
| PATCH | `/api/v1/pro/bookings/:id` | Accept / decline booking |

### Services & Categories [PLANNED]

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/categories` | List categories |
| GET | `/api/v1/services` | List services |
| POST | `/api/v1/pro/services` | Add service to ProAccount |
| PATCH | `/api/v1/pro/services/:id` | Update service |
| DELETE | `/api/v1/pro/services/:id` | Remove service |

### Reviews [PLANNED]

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/reviews` | Create review |
| GET | `/api/v1/professionals/:id/reviews` | Professional's reviews |

### External Services (Planned)

| Service | Purpose |
|---------|---------|
| SMS Gateway (Infobip / local) | Notifications |
| CMI / Stripe | Payment |
| SendGrid / SES | Transactional email |
| AWS S3 / Cloudinary | Images & portfolio |
| Google Maps / Mapbox | Geolocation |

---

*Last updated: 2026-05-19 — reflects auth, roles, and ProAccount implementation.*
