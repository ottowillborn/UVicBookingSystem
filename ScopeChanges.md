Due to the ambitious nature of the project, we were not able to 100% implement all specifications in this cycle. This file outlines our challenges and what features made it into the latest release.

## Anticipated design
The Anticipated design is outlined in `docs/PRD.md`. As per the project specifications, we were aiming to implement a room scheduling system for UVic.\
The project has the following functional requirements:
1. Staff can view available classrooms and reserve a classroom
2. When two people attempt to book the same room and time slot, only one booking is successful
3. Allows staff to cancel their bookings
4. The application must build and run in a Docker container.
5. The application supports three roles: staff, registrar, and admin; see PRD for more details.

We also have the following non-functional requirements:
1. Fast response time
2. Documentation
3. Testing - integrated with docker compose
4. Test plan for manual e2e testing

For a comprehensive description of all functional and non-functional requirements, see https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/course_code/course_notes/-/blob/master/project/Cycle1.md#Implementation.

## Challenges Encountered
Some of the below features were either excluded from this cycle or included with overcome barriers. 

### Hardware Specificity
The k6 docker image used for performance testing does not support apple silicon, so it was nearly scrubbed from this cycle due to anxieties around portability. 

### Conflict Escalation
Due to time constraints we did not attempt to implement support ticketing and other conflict resolutions.

### Data Model Revision
Due to inconsistencies between the frontend and the backend, a large chunk of our time was spent remodelling the DTO for room booking creation and room booking editing. We also remodelled the `bookings` table in postgres to store the date and times of bookings as strings to ensure compatability with the other services.

## Implemented Functionality
- Staff features
  - View available classrooms and reserve with one click
  - Booking cancellation (no simple 'undo' function)
  - View booking history
- Registar features
  - Maintain classrooms and time slots
- View logs
- Admin features
  - audit records
- Concurrency 
  - Prevents double bookings for the same time slot

## Implemented Testing
- Unit tests for backend service
- Bruno API tests
- Acceptance tests - backend unit tests align with user stories in `docs/PRD.md`
  - See `AcceptanceTests.md` for manual testing instructions.
- k6 performance testing - functional on x86 machines; removed from release due to Apple Silicon incompatability.

## Implemented Deployment
- Containerization - all services can be run using docker compose
- CI/CD - continuous integration pipeline runs testing on merge requests