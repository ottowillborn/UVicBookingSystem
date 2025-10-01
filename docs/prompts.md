## Prompt 1.1 with ChatGPT

“If I give you an image of a utility tree and my 5 scenarios, can you generate a new utility tree similar to the one given along with explanations?”

### Response

```mmd
graph TD
    A[Utility]

    %% Branches
    A --> B[Functionality]
    A --> C[Consistency]
    A --> D[Performance]
    A --> E[Security / User Management]
    A --> F[Modifiability]

    %% Functionality
    B --> B1[Booking]
    B1 --> S1["Scenario 1: Staff can view available classrooms and reserve with one click (H)"]

    %% Consistency
    C --> C1[Atomic Decisions]
    C1 --> S2["Scenario 2: Only one successful booking per classroom/time slot (H)"]

    %% Performance
    D --> D1[Responsiveness]
    D1 --> S3["Scenario 3: Queries and operations respond <2s, avg ~0.5s (M)"]

    %% Security / User Management
    E --> E1[Roles]
    E1 --> S4["Scenario 4: Different user types with tailored privileges (M)"]

    %% Modifiability
    F --> F1[Cancellation & Rebooking]
    F1 --> S5["Scenario 5: Cancellation frees up the booked room (M)"]
```

## Prompt 1.2 with Claude AI

“From this document, can you, in bullet point form, come up with 15 user stories for the functionality and quality requirements?”

## Prompt 2.1 with Gemini

"From this database schema used to schedule room bookings, how can I add a constraint so booking times for the same room cannot overlap"

### Response:

Enable the GIST Extension: First, you need to enable the btree_gist extension in your database. This extension provides the GiST (Generalized Search Tree) operator classes needed for the exclusion constraint. You only need to do this once.

```sql
CREATE EXTENSION btree_gist;
```

Modify the bookings table: Instead of the UNIQUE constraint, you'll add the EXCLUDE constraint. This constraint checks for overlaps between the time ranges (tstzrange) for a given room. The syntax USING GIST specifies the index type to use for this check. The WITH && operator checks for overlap.

```sql
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    -- New exclusion constraint for no-overlap
    EXCLUDE USING GIST (
        room_id WITH =,
        tsrange(start_time, end_time) WITH &&
    )
);
```

## Prompt 3.0 with Copilot

"Give a rundown for implementing a JWT auth system in this nest backend" (the backend was passed as context to Copilot)

## Prompt 3.1 ChatGtp: Showing all rooms

### Prompt

I want to start by making an endpoint to show all listing by first making an endpoint or at least a function to get all rooms. this is not checking if they are available or not yet

this is at the top of user service but I feel like I probably need to make a room service?

also with the permission in the jwt, how do I check it to show content or should that be at a jwt level

I have staff, registrar, and admin

staff can view,create, edit, cancel bookings

registrar can view and cancel bookings

admin can get a view of how things are going kinda like reports

for future: endpoint with filter options

### Response

1.  **Create a Rooms module/service/controller**  
     src/rooms/rooms.service.ts

    ````js
    import { Inject, Injectable } from '@nestjs/common';
    import { Pool } from 'pg';
    import { PG_POOL } from '../db.module';

         export type Room = {
         id: number;
         name: string;
         type: string;
         capacity: number;
         building: string;
         url: string | null;
         };

         @Injectable()
         export class RoomsService {
         constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

         async findAll(): Promise<Room[]> {
             const res = await this.pool.query<Room>(
             'SELECT id, name, type, capacity, building, url FROM rooms ORDER BY id ASC'
             );
             return res.rows;
         }
         }
         ```
    ````

    src/rooms/rooms.controller.ts

    ```js
    import { Controller, Get, UseGuards } from '@nestjs/common';
    import { RoomsService } from './rooms.service';
    import { JwtAuthGuard } from '../auth/jwt-auth.guard';

    @Controller('rooms')
    @UseGuards(JwtAuthGuard) // must be logged in
    export class RoomsController {
    constructor(private readonly rooms: RoomsService) {}

    @Get()
    async list() {
        // for now: everyone with a valid token can list rooms
        return this.rooms.findAll();
    }
    }
    ```

    src/rooms/rooms.module.ts

    ```js
    import { Module } from "@nestjs/common";
    import { DbModule } from "../db.module";
    import { RoomsService } from "./rooms.service";
    import { RoomsController } from "./rooms.controller";

    @Module({
      imports: [DbModule],
      controllers: [RoomsController],
      providers: [RoomsService],
    })
    export class RoomsModule {}
    ```

    Wire it up

    ```js
    // app.module.ts
    import { Module } from "@nestjs/common";
    import { RoomsModule } from "./rooms/rooms.module";
    import { AuthModule } from "./auth/auth.module";
    import { DbModule } from "./db.module";

    @Module({
      imports: [DbModule, AuthModule, RoomsModule],
    })
    export class AppModule {}
    ```

    2.  **“Do I need a RoomsService?”**

        Yes. Keep UsersService for users/auth, and create a RoomsService for room queries. Clear separation makes things easier as you add features (filters, availability, etc.).

    3.  **Where do I check permissions?**

        Backend enforces authorization.

        For this list endpoint, require any valid JWT (via JwtAuthGuard).

        Later, when you add create/edit/cancel/report endpoints:

        staff: allow create/edit/cancel bookings

        registrar: allow view + cancel

        admin: allow reports/analytics

        You’ll add a simple roles guard to those routes:

        @Roles('staff','registrar','admin') // example
        @UseGuards(JwtAuthGuard, RolesGuard)
        @Get('something-secure')

        …and still re-check inside the service for defense in depth.

        Frontend can hide buttons based on the token’s permission claim, but never rely on the frontend for security; always enforce on the server.

    4.  **Shaping the listing endpoint (now vs later)**  
        Now: keep it dead simple—GET /rooms returns all rooms.

        Soon: add optional filters (still just listing, not availability):

        GET /rooms?building=ECS&minCapacity=40&type=Lecture

        Availability later (separate concern):

        GET /rooms/availability?start=2025-10-01T09:00&end=2025-10-01T10:00

        or GET /rooms?start=...&end=...&onlyAvailable=true (either design works)

    5.  **Tiny frontend fetch (for your landing page)**

            ```js
            const token = localStorage.getItem('token'); // or cookie
            const res = await fetch(`${API_BASE}/rooms`, {
            headers: { Authorization: `Bearer ${token}` },
            });
            const rooms = await res.json();

            ```

## Prompt 4.1 Claud: booking system

Getting help making the booking system and view for staff users

### Prompt:

Fed claud our idea of showing a schedule for each day. it started with showing Claud an image of a similar booking system like the uvic library one and trying to replicte

### response:

Very large file called `room-booking-home.tsx` (now named `Room-Booking.tsx`). The current file has all the same structure but the one Claud gave us used client side data as a place holder. It was up to use to alter it so the front end was calling the backend to get current data and book rooms.

## prompt 5.1 Chat GPT: format timestamp string

### Propmt

turn this string format yyy-mm-dd to a postgress timestamp friendly format

### Response

```ts
private toTimestamp(date: string, time12h: string): string {
    // date: "YYYY-MM-DD", time12h: "hh:mm AM/PM"
    const m = time12h.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!m) throw new BadRequestException(`Invalid time: ${time12h}`);
    let [_, hh, mm, mer] = m;
    let h = parseInt(hh, 10);
    if (mer.toUpperCase() === 'PM' && h !== 12) h += 12;
    if (mer.toUpperCase() === 'AM' && h === 12) h = 0;
    const HH = String(h).padStart(2, '0');
    // Return as "YYYY-MM-DD HH:MM:SS" for Postgres timestamp (no TZ)
    return `${date} ${HH}:${mm}:00`;
  }
```
