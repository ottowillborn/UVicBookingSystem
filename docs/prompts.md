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