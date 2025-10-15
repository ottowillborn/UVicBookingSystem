## Module Diagrams

This diagram depicts the architecture of the backend layer; how it interfaces with the frontend and the database, and how the various modules interact with each other.

```mermaid
graph TD
    subgraph "Frontend (ReactJs)"
        ClientApp[React Client]
    end

    subgraph "Backend (NestJS)"
        AppModule[Nest AppModule]
        AuthModule[AuthModule]
        UsersModule[UsersModule]
        BookingsModule[BookingsModule]
        RoomsModule[RoomsModule]
        DbAccessModule[DbAccessModule]
        JwtPassportModule["JwtModule / PassportModule"]
    end

    subgraph "Database"
        DbNode["PostgreSQL"]
    end

    ClientApp -. "API Requests" .-> AppModule

    AppModule -. "imports" .-> AuthModule
    AppModule -. "imports" .-> UsersModule
    AppModule -. "imports" .-> BookingsModule
    AppModule -. "imports" .-> RoomsModule

    AuthModule -. "depends on" .-> UsersModule
    AuthModule -. "uses" .-> JwtPassportModule

    UsersModule -. "uses" .-> DbAccessModule
    BookingsModule -. "uses" .-> DbAccessModule
    RoomsModule -. "uses" .-> DbAccessModule

    DbAccessModule -. "manages connection to" .-> DbNode
```