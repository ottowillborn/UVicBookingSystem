This file contains instructions for manual e2e testing. All tests assume the precondition that all services (frontend, backend, database) are running with the associated docker command in `README.md`.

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

### Invlaid account creation - duplicate email

Precondition - The user is on the login page and an account with the email to be used already exists
Steps:

1. click the blue `sign up` text
2. enter email and password
3. select any user type from the dropdown
4. click the blue `sign up` button
   Acceptance: red text "user already exists" appears

### Invalid email format

Precondition - The user is on the login page
Steps:

1. click the blue `sign up` text
2. enter an invalid email that does not contain '@' (e.g. "notanemail") and a password
3. select any user type from the dropdown
4. click the blue `sign up` button
   Acceptance: red text "invalid email format" appears

### Short password

Precondition - The user is on the login page
Steps:

1. click the blue `sign up` text
2. enter a valid email and a password < 6 characters (e.g. "short")
3. select any user type from the dropdown
4. click the blue `sign up` button
   Acceptance: red text "password must be at least 6 characters" appears

### Invalid login

Precondition - The user is on the login page, and atleast 1 user is registered for the application
Steps:

1. enter the correct email
2. enter an incorrect password
3. click the blue `sign in` button
   Acceptance: red text "invalid credentials" appears

## Staff room booking

### Valid staff room booking

Precondition - The user is on the home page
Steps:

1. click the blue `book a room` button
2. click the orange `new booking` button in the upper right
3. select a room, start time, end time, and enter a title. Ensure start time is _before_ end time.
4. click the orange `create booking` button.
   Acceptance: the booking appears in the calendar window with correct title, start time, and end time

### Invalid staff room booking - temporal order

Precondition - The user is on the home page
Steps:

1. click the blue `book a room` button
2. click the orange `new booking` button in the upper right
3. select a room, start time, end time, and enter a title. Ensure start time is _after_ end time.
4. click the orange `create booking` button.
   Acceptance: an error dialogue appears alerting the error in temporal order, and the booking is not made.

### Invalid staff room booking - occupied

Precontiion - The user is on the home page and a booking is made.
Steps:

1. Click the orange `new booking` button in the upper right
2. Create a booking with the same room as the existing booking that overlaps its time.
3. Acceptance: an error dialogue appears alerting the error of room unavailability.

### Staff view bookings

Precondition - the user is on the "book a room" page and >= 1 bookings are made
Steps:

1. click the blue `My Bookings` button in the top right
   Acceptance: All user's bookings appear in a list from the top of the window.

## Administration

### Registrar booking viewing

Precondition - the user is logged in as a registrar user on the home page and staff users have made >= 1 bookings.
Steps:

1. click the blue `Manage Rooms` button.
   Acceptance: The registrar user can see all present bookings in the system in the calendar view.

### Registrar booking management

Precondition - the user is logged in as a registrar user on the home page and staff users have made >= 1 bookings.
Steps:

1. click the blue `Manage Rooms` button.
2. click the red trash can symbol on a booking
3. confirm the decision to delete the booking in the dialogue box
   Acceptance: The booking no longer appears in the calendar window

### Admin view booking

Precondition - the user is logged is as an admin user on the home page and staff uses have made >= 1 bookings.
Steps:

1. click the blue `View All Bookings` button
   Acceptance: All bookings appear in a list each with their associated, room, time, and the booking owner's email.
