This file contains instructions for manual e2e testing.

## Account creation and authentication
### new staff user
Precondition - The user is on the login page
Steps:
1. click the blue `sign up` text
2. enter email and password
3. select `staff` from user dropdown
4. click the blue `sign up` button
5. click the blue `sign in` button
Acceptance: The user is taken to the staff home screen

### new registrar user
Precondition - The user is on the login page
Steps:
1. click the blue `sign up` text
2. enter email and password
3. select `registrar` from user dropdown
4. click the blue `sign up` button
5. click the blue `sign in` button
Acceptance: The user is taken to the registrar home screen

### new admin user
Precondition - The user is on the login page
Steps:
1. click the blue `sign up` text
2. enter email and password
3. select `admin` from user dropdown
4. click the blue `sign up` button
5. click the blue `sign in` button
Acceptance: The user is taken to the admin home screen

### Invalid login
Precondition - The user is on the login page, and atleast 1 user is registered for the application
Steps:
1. enter the correct email
2. enter an incorrect password
3. click the blue `sign in` button
Acceptance: red text "invalid credentials" appears

## Room management
### Valid staff room booking
Precondition - The user is on the home page
Steps:
1. click the blue `book a room` button
2. click the orange `new booking` button in the upper right
3. select a room, start time, end time, and enter a title. Ensure start time is *before* end time.
4. click the orange `create booking` button.
Acceptance: the booking appears in the calendar window with correct title, start time, and end time

## Invalid staff room booking - temporal order
Precondition - The user is on the home page
Steps:
1. click the blue `book a room` button
2. click the orange `new booking` button in the upper right
3. select a room, start time, end time, and enter a title. Ensure start time is *after* end time.
4. click the orange `create booking` button.
Acceptance: an error dialogue appears alerting of the error in temporal order, and the booking is not made.

## Admin / Registrar features
