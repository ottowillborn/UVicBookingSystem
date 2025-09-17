## Prompt 1.1 with ChatGPT
“If I give you an image of a utility tree and my 5 scenarios, can you generate a new utility tree similar to the one given along with explanations?”

Which ultimately resulted in the following Mermaid code:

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
