# Sequence Diagrams

## User Creation (Sign-Up)

This diagram illustrates the sequence of interactions when a new user signs up.

```mermaid
sequenceDiagram
    participant User
    participant AuthForms as "Frontend: AuthForms.tsx"
    participant AuthController as "Backend: auth.controller.ts"
    participant AuthService as "Backend: auth.service.ts"
    participant UsersService as "Backend: users.service.ts"
    participant DB as "Database"

    User->>AuthForms: Fills and submits sign-up form
    AuthForms->>AuthController: POST /auth/register with user data
    AuthController->>AuthService: register(userData)
    AuthService->>UsersService: create(userData)
    UsersService->>DB: INSERT new user
    DB-->>UsersService: Return created user
    UsersService-->>AuthService: Return created user
    AuthService-->>AuthController: Return success
    AuthController-->>AuthForms: Respond with success message
    AuthForms->>User: Display "Account created!"
```

## User Authentication (Sign-In)

This diagram illustrates the sequence of interactions when a user signs in.

```mermaid
sequenceDiagram
    participant User
    participant AuthForms as "Frontend: AuthForms.tsx"
    participant AuthController as "Backend: auth.controller.ts"
    participant AuthService as "Backend: auth.service.ts"
    participant UsersService as "Backend: users.service.ts"
    participant DB as "Database"

    User->>AuthForms: Fills and submits sign-in form
    AuthForms->>AuthController: POST /auth/login with credentials
    AuthController->>AuthService: login(credentials)
    AuthService->>UsersService: findOneByEmail(email)
    UsersService->>DB: SELECT user by email
    DB-->>UsersService: Return user data
    UsersService-->>AuthService: Return user data
    AuthService->>AuthService: Validate password and generate JWT
    AuthService-->>AuthController: Return JWT
    AuthController-->>AuthForms: Respond with access_token
    AuthForms->>AuthForms: Store token and redirect user
```

## Booking Creation

This diagram illustrates the sequence of interactions when a user creates a booking.

```mermaid
sequenceDiagram
    participant User
    participant RoomBooking as "Frontend: Room-Booking.tsx"
    participant BookingsController as "Backend: bookings.controller.ts"
    participant BookingsService as "Backend: bookings.service.ts"
    participant DB as "Database"

    User->>RoomBooking: Selects room, date, and time
    RoomBooking->>BookingsController: POST /bookings with booking data
    BookingsController->>BookingsService: create(bookingData)
    BookingsService->>DB: INSERT new booking
    DB-->>BookingsService: Return created booking
    BookingsService-->>BookingsController: Return created booking
    BookingsController-->>RoomBooking: Respond with success message
    RoomBooking->>User: Display "Booking created!"
```
