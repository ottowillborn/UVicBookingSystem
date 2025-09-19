# Test Plan
Testing for Quality Requirements
All tests will be designed to run within a docker container. Unit tests will be used to test individual functionality while integration tests will test how all the difference functions are working together. Performance tests will be used to test stress and limits of the system.

### Unit Tests
Framework / tool: Jest
The backend application will get imported as a service and tests will be run without a network. These tests will be very handy for verifying individual functionality and will be used extensively in CI. Doing so will help us test the individual functionalities of all scenarios.

Key risk to test against:
Correct Logic
Input handling

E.g. Timeslot Manager sets the status of the timeslot to be reserved in the database when called with specific parameters.

### Integration Tests
Framework / tool: Jest + Supertest
Supertest will be used with Jest to access endpoints for the application in-process. This will call the endpoint over a network and capture the response so it can be validated for correctness. which in turns calls functions and services to complete a scenario.

Key risk to test against:
Contract integrity
Error handling

E.g. Calling the View Timeslots endpoint will check if the user is authorized then return a list of all available time slots for the given time range.

### Performance Tests
Framework / tool: Jmeter
Performance tests will help find how the applications handle various loads and what the limits of the system are. This will help us specifically with Scenario 3 as it is time related. While this can also be done by firing off a single request, this would not be a regular load of the systems so the response time would not be as valuable. Jmeter can easily spin up multiple threads and keep track of reporting to easily analyze results. 

Key risk to test against:
High number of concurrent users
Latency

E.g. Given there are 100 users presently using a system,  reserve timeslot requests will take no more than 2 seconds to respond with an average of 0.5 seconds.

## Test Structure
Keep a separate folder that contains all testing scripts. This folder will be split up into subfolders for unit, integration, and performance tests. Unit tests should be updated every time new functionality is added and will be run any time new code is merged as part of the CI pipeline along with integration tests. Performance tests should be run weekly to make sure that the system is performing optimally.

- Scenario 1: Staff can view available classrooms and reserve with one click (H)
- Scenario 2: Only one successful booking per classroom/time slot (H)
- Scenario 3: Queries and operations respond <2s, avg ~0.5s (M)
- Scenario 4: Different user types with tailored privileges (M)
- Scenario 5: Cancellation frees up the booked room (M)




