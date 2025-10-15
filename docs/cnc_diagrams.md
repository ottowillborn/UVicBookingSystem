# User Creation and Login Process Diagrams

This file lists Component and Connector diagrams for key processes in the application.

## Component & Connector Diagram

This diagram shows the components involved in user authentication.

```mermaid
graph TD
    subgraph "Frontend (React)"
        AuthForms["AuthForms.tsx (UI)"]
    end

    subgraph "Backend (NestJS)"
        AuthController["auth.controller.ts"]
        AuthService["auth.service.ts"]
        UsersService["users.service.ts"]
        JwtStrategy["jwt.strategy.ts"]
    end

    subgraph "Database"
        DB[(User Table)]
    end

    AuthForms -- "HTTP Request" --> AuthController
    AuthController -- "Connects to" --> AuthService
    AuthService -- "Connects to" --> UsersService
    AuthService -- "Connects to" --> JwtStrategy
    UsersService -- "CRUD Operations" --> DB
```

## Component & Connector Diagram (Room Booking)

This diagram shows the components involved in the room booking process. Precondition assumes a user is logged in as staff.

```mermaid
graph TD
    subgraph "Frontend (React)"
        RoomBookingUI["Room-Booking.tsx (UI)"]
    end

    subgraph "Backend (NestJS)"
        BookingsController["bookings.controller.ts"]
        BookingsService["bookings.service.ts"]
        RoomsController["rooms.controller.ts"]
        RoomsService["rooms.service.ts"]
    end

    subgraph "Database"
        BookingsTable[(Bookings Table)]
        RoomsTable[(Rooms Table)]
    end

    RoomBookingUI -- "1. GET /rooms" --> RoomsController
    RoomsController -- "2. " --> RoomsService
    RoomsService -- "3. Read rooms" --> RoomsTable
    RoomsTable -- "4. Rooms data" --> RoomsService
    RoomsService -- "5. " --> RoomsController
    RoomsController -- "6. Rooms list" --> RoomBookingUI
    
    RoomBookingUI -- "7. POST /bookings" --> BookingsController
    BookingsController -- "8. " --> BookingsService
    BookingsService -- "9. Create booking" --> BookingsTable
```

