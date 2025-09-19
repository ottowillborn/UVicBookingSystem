# Product Requirements Doc
## Overview
The goal of this project is to design, implement, deploy, test, and refactor a substantial software system. In the past we would build a Java system with a simple file data store. Now, with GenAi, we can be more ambitious. This project is not, however, merely about writing code. It is about understanding system design choices and tradeoffs [[1]](#ref1).
The project in this case is to create a room scheduling system for UVic. This project will be produced as a WebApp that can replace the current method of scheduling rooms (by hand).

This project will reflect a rigorous attempt to learn software architecture skills, good software development practices, and competent technical writing skills by all members of our team.

## Objectives and Goals
At a high level, this product will facilitate users booking a room at UVic for a specified time slot, whether for lecture, tutorial, lab, seminar, etc. Development of the product will be done in two cycles: cycle 1, developing a prototype; and cycle 2, expanding on the prototype after testing and peer-review. The product will be developed using monolithic architecture (monorepo) containing frontend, backend, and data layer implementations.

The project team is split into three developers and a project manager. Each developer is assigned to a software layer (frontend, backend, data); the project manager maintains the gitlab repo - providing code reviews and merge requests - and delegates tasks to developers.

## User Stories
Constructing user stories provides a way to identify product requirements that most pertain to real-world users. These user stories are reflected in the team’s GitLab issues. User stories were drafted using AI; see Prompt 1.2 in `prompts.md`.

**Reserve Classroom - Priority: 2 - Deadline: ASRs: Usability, Performance, Reliability ADRs: [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)** \
As a staff member, I want to view available classrooms and reserve one with a single click, so that I can quickly secure a room for my class without navigating through complex booking processes.

**Maintain Classroom - Priority 4 - Deadline:  ASRs: Security, Maintainabilty, Usability ADRs: [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)** \
As a registrar, I want to maintain classroom and time slot information while having the ability to handle escalations and view booking statistics, so that I can ensure the scheduling system operates smoothly and address any conflicts or issues that arise.

**Prevent Double Booking - Priority 3 - Deadline: ASRs: Reliability, Scalability/Concurrency, Performance, Usability ADRs: [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)** \
As any user making concurrent bookings, I want the system to prevent double bookings by allowing only one successful reservation per time slot, so that I receive immediate feedback on booking success or failure without conflicts arising later.

**Cancel Booking - Priority 2  - Deadline: ASRs: Reliability, Performance, Usability ADRs: [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)** \
As a staff member, I want to cancel my existing bookings and have the system immediately free up those time slots, so that other users can book the newly available rooms and I can adjust my schedule as needed.

**Response Time - Priority 3  - Deadline: ASRs: Performance, Scalability, Usability ADRs: [ADR2](decisions/ADR2-Backend.md)** \
As any user of the system, I want all booking operations and queries to respond within 2 seconds with an average response time of 0.5 seconds, so that the application feels responsive and doesn't interrupt my workflow during busy booking periods.

**Get System Overview - Priority 5 - Deadline: ASRs: Security, Maintainabilty, Performance ADRs: [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)** \
As an admin, I want to view a list of all current bookings across all classrooms and time slots, so that I can get an overview of system usage without needing to modify or interfere with individual reservations.

**View Booking History - Priority 4  - Deadline: ASRs: Security, Maintainabilty, Performance ADRs: [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)** \
As a staff member, I want to view my complete booking history, so that I can track my past reservations and better plan future classroom needs.

**Manage Accounts - Priority 5 - Deadline: ARSs: Security, Reliability, Maintainabilty ADRs: [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)** \
As a registrar, I want to manually release bookings or block abusive accounts when necessary, so that I can handle escalations and maintain fair access to classroom resources.

**View Booking Logs - Priority 5 - Deadline: ASRs: Security, Maintainabilty, Performance ADRs: [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)** \
As a registrar, I want to view detailed statistics and logs of all booking activities, so that I can analyze usage patterns and optimize classroom allocation.

**Sign In - Priority 1 - Deadline: ASRs: Security, Reliability, Maintainabilty ADRs: [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)** \
As any user, I want to sign in securely using JWT or Auth.js authentication, so that my account and bookings are protected and the system can track my activities appropriately.

**Document API - Priority 1 - Deadline: ASRs: Maintainabilty, Interoperability ADRs: [ADR2](decisions/ADR2-Backend.md)** \
As a developer/administrator, I want comprehensive API documentation through Swagger or equivalent tools, so that I can understand and integrate with the system's endpoints effectively.

**Configure Docker - Priority 1 - Deadline: ASRs: Maintainabilty, Porability, Reliability ADRs:** \
As a system operator, I want to deploy and run the entire application using a single `docker compose` command, so that I can easily set up the system in any environment without complex configuration.

**Handle Booking Conflicts - Priority 2 - Deadline: ASRs: Reliability, Usability, Performance ADRs: [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md)** \
As any user, I want the system to provide clear failure messages when my booking attempt conflicts with another user's successful booking, so that I understand exactly why my reservation failed and can choose an alternative.

**Undo Booking Changes - Priority: 3 - Deadline: ASRs: Reliability, Usability, Maintainabilty ADRs: [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)** \
As a staff member, I want to undo or rollback recent booking changes when necessary, so that I can correct mistakes or respond to last-minute schedule changes effectively.

**Ensure Booking Atomicity - Priority: 2 - Deadline: ASRs: Reliability, Scalability/Concurrency, Performance ADRs: [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)** \
As any user, I want the system to maintain data consistency and prevent race conditions during high-traffic periods, so that booking integrity is preserved even when multiple users are competing for the same resources simultaneously.

## Functional Requirements
The following requirements lay out what our system must do. These requirements are adapted from [[2]](#ref2).
- Staff can view available classrooms and reserve with one click.
- When two people compete for the same time slot, the system allows only one success and gives the other a clear failure message; no double bookings.
- Supports cancellation, and rollback/undo when necessary.
- Need a way to manage user accounts and roles
- Everything must run and be verifiable in a Docker container through a test plan.
- Roles - Multiple roles with varying permissions:
  - Staff: sign in; browse availability; create/cancel own bookings; view own history.
  - Registrar: sign in; maintain classrooms/time slots; handle escalation (manual release or block abusive accounts if needed); view statistics/logs; manage schedule integrity.
  - Admin: sign in; system-level configuration; view audit records and health; does not intervene in daily bookings.

## Quality Attribute Requirements
The following requirements lay out how well our system must perform:
- **Concurrency correctness** - for the same classroom and time slot, there must be exactly one successful booking.
- **Reasonable responsiveness** - queries and operations should feel smooth in the demo environment.
- **Documentation available** - provide API documentation (Swagger or equivalent).
- **Portable** - provide a local start command (docker compose up) and list default accounts and health check URLs in the README.
- **Security** - users should have differing permissions based on their assigned role. Users with lower permissions should never be able to use higher permission features.

From the above requirements, 5 scenarios were imagined.

### Scenario 1 - Booking
| Aspect | Details |
|-|-|
| Business Goals | Staff can view available classrooms and reserve with one click |
| Quality Attributes | Functionality |
| Source | UVic classes |
| Stimulus | Need for classroom organization  |
| Response | Create an app that handles classroom booking |
| Response Metric  | Yes/No; system can handle single bookings of classrooms with their corresponding class |

### Scenario 2 - Atomic Decisions
| Aspect | Details |
|-|-|
| Business Goals | For the same classroom and time slot, there must be exactly one successful booking |
| Quality Attributes | Consistency |
| Source | Many teaching staff booking at the same time |
| Stimulus | Two or more teaching staff try to book the same room at the same time |
| Response | Enforce atomicity of class rooms. If room is booked, then no one else can book |
| Response Metric  | Strive for 0% double booking |

### Scenario 3 - Responsiveness
| Aspect | Details |
|-|-|
| Business Goals | Queries and operations should feel smooth in the demo environment |
| Quality Attributes | Responsiveness |
| Source | WebApp infrastructure must process a multitude of user requests |
| Stimulus | Infrastructure has its response times tested by multiple concurrent users |
| Response | Implement queues and resource distribution |
| Response Metric  | < 2s response time and ~.5 s response time average |

### Scenario 4 - Roles
| Aspect | Details |
|-|-|
| Business Goals | Providing different user experiences for different classes of users allowing for proper usage and maintenance |
| Quality Attributes | Customized user experience |
| Source | Several user types will use the WebApp (Staff, Registrar, Admin) |
| Stimulus | Some users should have heightened privileges. Average user needs not concern with some privileges |
| Response | Create user types and register them accordingly |
| Response Metric  | Successful role implementation looks like all users are capable of doing their corresponding expectations |

### Scenario 5 - Booking Cancellation
| Aspect | Details |
|-|-|
| Business Goals | Supports cancellation, and rollback/undo when necessary |
| Quality Attributes | Cancellation and rebooking |
| Source | The schedules of users may change |
| Stimulus | A user decides that a different time slot or class room better suits the needs of their students or teaching staff |
| Response | Implement a cancellation system which also frees up the once booked room |
| Response Metric  | After cancellation and page has been reloaded, the room will become available again |

The scenarios then construct a Quality Attribute Utility Tree

![alt text](images/utility-tree.png)

## Milestones and Deliverables
We will have two development deliverables as per [[1]](#ref1). At this stage it is too early to identify what goals we will set for Cycle 2 as it follows from what we achieve in Cycle 1. Cycle 1 dedicates time to developing a prototype.

### Milestone 1 - Monorepo Initialization - [(Link to Milestone 1)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/milestones/2#tab-issues)
This milestone is fulfilled by setting up our project structure for the prototype, including: frontend, backend, and database folders; git pre-commit hooks; linters; static analysis tools.

### Milestone 2 - Building the scaffolding - [(Link to Milestone 2)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/milestones/3#tab-issues)
Once the project structure is setup per Miletone 1, we will begin to flesh out scaffolding code for each software layer.

Frontend: initialize a React project and a frontend server.\
Backend: initialize a NestJS project and create empty API endpoints for frontend.\
Data: create a Postgres server, prototype database schema, and interface the dbms with the Backend.

### Milestone 3 - Minimum Viable Product - [(Link to Milestone 3)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/milestones/4#tab-issues)
At this stage, the product will satisfy the functional requirements mandated in [[2]](#ref2) and in the section [functional requirements](#functional-requirements).

### Milestone 4 - Release - [(Link to Milestone 4)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/milestones/5#tab-issues)
Now we will complete the remaining sister deliverables; namely:
- Docker container of application
- User Manual
- Commit Records
- Ensuring testing coverage
- Any records of misinterpretation of the design requirements

References\
<a name="ref1">
[1] N. Ernst, “Project Overview”, https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/course_code/course_notes/-/blob/master/project/project-overview.md
</a>

<a name="ref2">
[2] N. Ernst, “Cycle I”, https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/course_code/course_notes/-/blob/master/project/Cycle1.md
</a>
