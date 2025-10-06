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
Framework / tool: ~~Jmeter~~ K6 (For moderntiy and ease of use)  
Performance tests will help find how the applications handle various loads and what the limits of the system are. This will help us specifically with Scenario 3 as it is time related. While this can also be done by firing off a single request, this would not be a regular load of the systems so the response time would not be as valuable. ~~Jmeter~~ K6 can easily spin up multiple ~~threads~~ virtual users and keep track of reporting to easily analyze results. 

Key risk to test against:
High number of concurrent users
Latency

E.g. Given there are 100 users presently using a system,  reserve timeslot requests will take no more than 2 seconds to respond with an average of 0.5 seconds.

## Test Structure
Keep a separate folder that contains all testing scripts. This folder will be split up into subfolders for unit, integration, and performance tests. Unit tests should be updated every time new functionality is added and will be run any time new code is merged as part of the CI pipeline along with integration tests. Performance tests should be run weekly to make sure that the system is performing optimally.  

## Acceptance Testing
We will leverage our user stories / quality attributes and functional requirements to run tests that we will manually run for every release of the application.

### Scenario Testing  

#### Scenario 1: Easy app startup with docker command (H)  
This scenario will be validated once we can build (and continue to build) our application with  Docker commands such as “docker compose build” and “docker compose up”. We can also put our build commands and configurations into a build script.  

#### Scenario 2: Only one successful booking per classroom/time slot (H)  
This scenario will be validated by running performance tests with Jmeter simulating multiple users trying to book for the same time slot and maintaining atomicity. That is, if the app is successful, after testing with multiple users trying to book the same room at the same time concurrently, there are no errors or double bookings.  

#### Scenario 3: Queries and operations respond <2s, avg ~0.5s (M)  
This scenario will be validated by integration and performance tests. In an early stage, we can measure the response of time-sensitive operations and queries by using a timer such as performance.now() in TypeScript. At the performance stage we can check the response time of the actions taken by the virtual users.  

#### Scenario 4: Different user types with tailored privileges (M)  
This scenario will be validated at each stage of testing. If the users can maintain their roles and privileges as expected, then this scenario has been successfully completed.  

#### Scenario 5: Cancellation frees up the booked room (M)  
This scenario will be validated at each stage of testing. At the unit stage, the cancellation should free the booked room. At the integration stage, the freed room should update the UI to show that the room is now available. In the performance stage, users acting consecutively should be able to book (user 1), cancel (user 1), and book (user 2) the same room with no issue.  


### Function Requirements Testing

#### Staff User Features
Staff users should be able to view a filtered or unfiltered view of avaialable classrooms so they can create/edit/cancel their own bookings. They should also be notified any time a booking is canceled or booking was unsuccessfull.

#### Registrar User Features
Registrar users should be able to see all bookings for all users. They should also have the ability to manage escalations where they are notified that someone is abusing the system. This means that registrar users should also have the ability to cancel any booking for any user.

#### Admin User Features
Admin users should have the ability to see a log of all transactions from any user. they should also have the ability to view reports to analyse trends and availability of classrooms.






