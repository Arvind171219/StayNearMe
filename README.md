# StayNearMe.in

**Find Rooms & Stays Near You**

A room rental marketplace for students, PGs, rooms, and small hotels. Built with Spring Boot + React.

---

## Tech Stack

| Layer      | Technology                  |
|------------|-----------------------------|
| Backend    | Spring Boot 3.2 (Java 17)  |
| Frontend   | React 18 + Vite + Tailwind |
| Database   | MySQL 8                     |
| Auth       | JWT (jjwt 0.12)            |
| ORM        | Spring Data JPA             |
| Build      | Maven                       |

---

## Project Structure

```
stayNearMe/
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/staynearme/
│       ├── config/          # Security, CORS, Web configs
│       ├── controller/      # REST controllers
│       ├── dto/             # Request/Response DTOs
│       ├── entity/          # JPA entities & enums
│       ├── exception/       # Global exception handler
│       ├── repository/      # Spring Data repositories
│       ├── security/        # JWT filter, provider, UserDetailsService
│       └── service/         # Business logic
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance
│   │   ├── components/      # Navbar, RoomCard, SearchFilter, ProtectedRoute
│   │   ├── context/         # AuthContext
│   │   └── pages/           # Login, Register, Home, RoomDetails, etc.
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Prerequisites

- **Java 17+** (JDK)
- **Maven 3.8+**
- **Node.js 18+** & npm
- **MySQL 8** running locally

---

## Setup Instructions

### 1. Database Setup

```sql
CREATE DATABASE staynearme;
```

> The app uses `ddl-auto: update` so tables are created automatically.

### 2. Backend Setup

```bash
cd backend

# Update database credentials in src/main/resources/application.yml if needed
# Default: root / root

# Build & run
./mvnw spring-boot:run
```

Backend runs on **http://localhost:8080**

### 3. Frontend Setup

```bash
cd frontend

npm install
npm run dev
```

Frontend runs on **http://localhost:5173**

> Vite proxies `/api` and `/uploads` requests to the backend automatically.

### 4. Create an Admin User

Insert directly into MySQL after starting the backend:

```sql
INSERT INTO users (name, email, password, role, created_at) VALUES (
  'Admin',
  'admin@staynearme.in',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'ADMIN',
  NOW()
);
```

> Password is `password123` (bcrypt encoded). Or register via API and update role to ADMIN in DB.

---

## Roles

| Role  | Can Do                                              |
|-------|-----------------------------------------------------|
| USER  | Browse rooms, search, view details & owner contact  |
| OWNER | All USER features + create/edit/delete own listings |
| ADMIN | View all users, approve/delete any room listing     |

---

## API Endpoints

### Auth
| Method | Endpoint              | Description        | Auth |
|--------|-----------------------|--------------------|------|
| POST   | `/api/auth/register`  | Register new user  | No   |
| POST   | `/api/auth/login`     | Login & get JWT    | No   |

### Rooms
| Method | Endpoint               | Description              | Auth   |
|--------|------------------------|--------------------------|--------|
| GET    | `/api/rooms`           | List approved rooms      | No     |
| GET    | `/api/rooms/{id}`      | Room details             | No     |
| GET    | `/api/rooms/my-listings` | Owner's own rooms      | OWNER  |
| POST   | `/api/rooms`           | Create room (multipart)  | OWNER  |
| PUT    | `/api/rooms/{id}`      | Update room (multipart)  | OWNER  |
| DELETE | `/api/rooms/{id}`      | Delete own room          | OWNER  |

**Search query params:** `location`, `minPrice`, `maxPrice`, `roomType`, `facility`, `sortBy`

### Admin
| Method | Endpoint                       | Description    | Auth  |
|--------|--------------------------------|----------------|-------|
| GET    | `/api/admin/users`             | All users      | ADMIN |
| GET    | `/api/admin/rooms`             | All rooms      | ADMIN |
| PUT    | `/api/admin/rooms/{id}/approve`| Approve room   | ADMIN |
| DELETE | `/api/admin/rooms/{id}`        | Delete any room| ADMIN |

---

## API Request Examples

### Register
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rahul",
    "email": "rahul@example.com",
    "password": "pass1234",
    "role": "OWNER"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "rahul@example.com",
    "password": "pass1234"
  }'
```

### Create Room (multipart)
```bash
curl -X POST http://localhost:8080/api/rooms \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -F "title=Cozy Room near IIT" \
  -F "description=Well furnished room" \
  -F "price=5000" \
  -F "locationName=Powai, Mumbai" \
  -F "roomType=STUDENT" \
  -F "contactNumber=+919876543210" \
  -F "facilities=WiFi" \
  -F "facilities=AC" \
  -F "images=@photo1.jpg" \
  -F "images=@photo2.jpg"
```

### Search Rooms
```bash
curl "http://localhost:8080/api/rooms?location=Mumbai&roomType=STUDENT&minPrice=3000&maxPrice=8000&sortBy=price_asc"
```

### Approve Room (Admin)
```bash
curl -X PUT http://localhost:8080/api/admin/rooms/1/approve \
  -H "Authorization: Bearer <ADMIN_JWT_TOKEN>"
```

---

## MySQL Schema (Auto-generated)

```sql
-- users
CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('ADMIN','OWNER','USER') NOT NULL,
  created_at DATETIME
);

-- rooms
CREATE TABLE rooms (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  price DOUBLE NOT NULL,
  location_name VARCHAR(255) NOT NULL,
  latitude DOUBLE,
  longitude DOUBLE,
  room_type ENUM('STUDENT','PG','HOTEL') NOT NULL,
  contact_number VARCHAR(255) NOT NULL,
  status ENUM('PENDING','APPROVED') NOT NULL DEFAULT 'PENDING',
  owner_id BIGINT NOT NULL,
  created_at DATETIME,
  FOREIGN KEY (owner_id) REFERENCES users(id)
);

-- room_facilities
CREATE TABLE room_facilities (
  room_id BIGINT NOT NULL,
  facility VARCHAR(255),
  FOREIGN KEY (room_id) REFERENCES rooms(id)
);

-- room_images
CREATE TABLE room_images (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  image_url VARCHAR(255) NOT NULL,
  room_id BIGINT NOT NULL,
  FOREIGN KEY (room_id) REFERENCES rooms(id)
);
```

---

## License

MIT
