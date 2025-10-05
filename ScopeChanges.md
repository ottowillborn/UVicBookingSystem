As per the changed cycle 1 evaluation re. scope reduction, we have implemented the following features:

## Functionality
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

## Testing
- Unit tests for backend service
- Bruno API tests
- Acceptance tests - backend unit tests align with user stories in `docs/PRD.md`
  - See `AcceptanceTests.md` for manual testing instructions.

## Deployment
- Containerization - all services can be run using docker compose
- CI/CD - continuous integration pipeline runs testing on merge requests