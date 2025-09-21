# Product Requirements Doc
## Overview
The goal of this project is to design, implement, deploy, test, and refactor a substantial software system. In the past we would build a Java system with a simple file data store. Now, with GenAi, we can be more ambitious. This project is not, however, merely about writing code. It is about understanding system design choices and tradeoffs [[1](#ref1)]
The project in this case is to create a room scheduling system for UVic. This project will be produced as a WebApp that can replace the current method of scheduling rooms (by hand).

This project will reflect a rigorous attempt to learn software architecture skills, good software development practices, and competent technical writing skills by all members of our team.

## Objectives and Goals
At a high level, this product will facilitate users booking a room at UVic for a specified time slot, whether for lecture, tutorial, lab, seminar, etc. Development of the product will be done in two cycles: cycle 1, developing a prototype; and cycle 2, expanding on the prototype after testing and peer-review. The product will be developed using monolithic architecture (monorepo) containing frontend, backend, and data layer implementations.

The project team is split into three developers and a project manager. Each developer is assigned to a software layer (frontend, backend, data); the project manager maintains the gitlab repo - providing code reviews and merge requests - and delegates tasks to developers.

## User Stories
Constructing user stories provides a way to identify product requirements that most pertain to real-world users. These user stories are reflected in the team’s GitLab issues.
User stories were drafted using the help of AI; see Prompt 1.2 in `prompts.md` but after analysis, they were altered to better fit the project.

- **Book Classroom**  
**Priority:** High  
**ASRs:** Usability, Performance, Reliability  
**ADRs:** [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)  
**Gitlab Issue:** [Staff User Features (Issue #3)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/issues/3)  


- **Supervise Classroom**  
**Priority:** High    
**ASRs:** Security, Maintainabilty, Usability  
**ADRs:** [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)  
**Gitlab Issue:** [Registrar User Features (Issue #4)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/issues/4)


- **Monitor Classrom**  
**Priority:** Low  
**ASRs:**  Security, Maintainabilty  
**ADRs:** [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)  
**Gitlab Issue:** [Admin User Features (Issue #5)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/issues/5)

- **Role Based Availability**  
**Priority:** High  
**ASRs:** Security, Reliability  
**ADRs:**  [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)  
**GitLab Issue:** [Authentication / Authorization (Issue #6)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/issues/6)  

- **Configure Docker**  
**Priority:** High  
**ASRs:** Maintainabilty, Porability, Reliability  
**ADRs:** [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)  
**GitLab Issue:** [Portability (Issue #7)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/issues/7)

- **Usability**  
**Priority:** Medium  
**ASRs:** Usability, Responsiveness  
**ADRs:** [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)  
**GitLab Issue:** [Usability (Issue #8)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/issues/8)  

- **Documentation**  
**Priority:** Low  
**ASRs:** Usability, Learnability, Efficiency  
**ADRs:** [ADR1](decisions/ADR1-Frontend.md), [ADR2](decisions/ADR2-Backend.md), [ADR3](decisions/ADR3-DBMS.md)  
**GitLab Issue:** [Documentation (Issue #9)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/issues/9)

## Functional Requirements
The following requirements lay out what our system must do. These requirements are adapted from [[2](#ref2)].  
- Staff can view available classrooms and reserve with one click.  
Gitlab Issues: [Create Booking (Issue #26)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/26)

- Users can filter by classroom, time, or building to view avaible bookings
  GitLab Issues: [Filter Search (Issue #11)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/11)  

- When two people compete for the same time slot, the system allows only one success and gives the other a clear failure message; no double bookings.  
Gitlab Issue: [Handle Booking Conflicts (Issue #17)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/17)

- Supports cancellation, and rollback/undo when necessary.  
Gitlab Issue: [Cancel Token Notification (Issue #27)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/27)

- Roles - Multiple roles with varying permissions:
  - Staff: sign in; browse availability; create/cancel/edit own bookings; view own history.
  Gitlab Issues: [Cancel Booking (Issue #12)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/12), [View Booking History (Issue #13)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/13), [Sign in (Issue #16)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/16), [Edit Booking (Issue #18)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/18), [Create Booking (Issue #26)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/26)

  - Registrar: sign in; maintain classrooms/time slots; handle escalation (manual release or block abusive accounts if needed); view statistics/logs; manage schedule integrity.  
  Gitlab Issues: [Manage Escalation (Issue #14)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/14), [View Booking Logs (Issue #15)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/15), [Sign in (Issue #16)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/16)

  - Admin: sign in; system-level configuration; view audit records and health; does not intervene in daily bookings.
  Gitlab Issues: [Sign in (Issue #16)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/16), [Audit Trail (Issue #24)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/24)

## Quality Attribute Requirements
The following requirements lay out how well our system must perform:
- **Concurrency correctness** - for the same classroom and time slot, there must be exactly one successful booking.  
  Gitlab Issue: [Atomic Consistency (Issue #20)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/20)

- **Reasonable responsiveness** - queries and operations should feel smooth in the demo environment.  
Gitlab Issue: [Reasonable Response Time (Issue #21)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/21)

- **Documentation available** - provide API documentation (Swagger or equivalent).  
Gitlab Issues: [Swagger (Issue #23)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/23)

- **Portable** - provide a local start command (docker compose up) and list default accounts and health check URLs in the README.  
Gitlab Issue: [Configure Docker (Issue #19)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/19)

- **Security** - users should have differing permissions based on their assigned role. Users with lower permissions should never be able to use higher permission features.  
Gitlab Issue: [Information Security (Issue #22)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/work_items/22)

From the above requirements, 5 scenarios were imagined.

### Scenario 1 - Easy app startup with Docker command
| Aspect | Details |
|-|-|
| Business Goals | Quick startup of application will set us apart from competitors |
| Quality Attributes | Portability |
| Source | Host client environment |
| Stimulus | Docker command to start applications and make applications available over a network |
| Response | Docker command starts all containers needed and opens specific ports |
| Response Metric  | Application starts successfully and is available for use through a browser |

### Scenario 2 - Atomic Decisions
| Aspect | Details |
|-|-|
| Business Goals | Handling a load of 1000 users can raise our market value by 15% |
| Quality Attributes | Consistency |
| Source | 1000 or more teaching staff logged in and using app at the same time |
| Stimulus | Two or more teaching staff try to book the same room at the same time |
| Response | Enforce atomicity of class rooms. If room is booked, then no one else can book |
| Response Metric  | Strive for 0% double booking |

### Scenario 3 - Responsiveness
| Aspect | Details |
|-|-|
| Business Goals | Quick query and operation response should feel smooth to raise user satisfaction for the app |
| Quality Attributes | Responsiveness |
| Source | WebApp infrastructure must process a multitude of user requests |
| Stimulus | Infrastructure has its response times tested by multiple concurrent users |
| Response | Implement queues and resource distribution |
| Response Metric  | < 2s response time and ~ .5 s response time average |

### Scenario 4 - Information security
| Aspect | Details |
|-|-|
| Business Goals | Great security can greatly help us gain our customers confidence in us |
| Quality Attributes | Security |
| Source | Role based privilege (Staff, Registrar, Admin) |
| Stimulus | Staff user attempts to cancel another users booking |
| Response | Only staff users own bookings are visible for to user |
| Response Metric  | User is not able to see or cancel another users bookings |

### Scenario 5 - Documentation
| Aspect | Details |
|-|-|
| Business Goals | Lower startup cost by speeding up the onboarding process |
| Quality Attributes | Documentation |
| Source | Client usability |
| Stimulus | Naviagate to Swagger URL |
| Response | Description for each endpoint and a trigger to call the endpoint |
| Response Metric  | Accurate description with ability to use endpoints and generate responses for analysis |

The scenarios then construct a Quality Attribute Utility Tree

```mermaid
graph TD
    A[Utility]

    %% Branches
    A --> B[Portability]
    A --> C[Consistency]
    A --> D[Performance]
    A --> E[Security / User Management]
    A --> F[Documentation]

    %% Functionality
    B --> B1[One Command Setup]
    B1 --> S1["Scenario 1: Easy app startup with simple docker command (H)(H)"]

    %% Consistency
    C --> C1[Atomic Decisions]
    C1 --> S2["Scenario 2: Only one successful booking per classroom/time slot under any stress or load 
    (H)(M)"]

    %% Performance
    D --> D1[Responsiveness]
    D1 --> S3["Scenario 3: Queries and operations respond <2s, avg ~0.5s (M)(M)"]

    %% Security / User Management
    E --> E1[Confidentiality]
    E1 --> S4["Scenario 4: Information Integrity is kept is through role management (M)(L)"]

    %% Documentation
    F --> F1[Swagger]
    F1 --> S5["Scenario 5: Swagger page (with description) is available for the API of the application. (M)(M)"]
```

## Milestones and Deliverables
We will have two development deliverables as per [[1](#ref1)]. At this stage it is too early to identify what goals we will set for Cycle 2 as it follows from what we achieve in Cycle 1. Cycle 1 dedicates time to developing a prototype.  

All Issues have been sorted into these milestones so we can plan what tickets are being worked on during the sprint and when.

### Milestone 1 - Monorepo Initialization - [(Link to Milestone 1)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/milestones/2#tab-issues)  
**Predicted Timeline:** Sep 21, 2025–Sep 22, 2025  

This milestone is fulfilled by setting up our project structure for the prototype, including: frontend, backend, and database folders; git pre-commit hooks; linters; static analysis tools.

### Milestone 2 - Building the scaffolding - [(Link to Milestone 2)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/milestones/3#tab-issues)  
**Predicted Timeline:** Sep 22, 2025–Sep 25, 2025

Once the project structure is setup per Miletone 1, we will begin to flesh out scaffolding code for each software layer.

Frontend: initialize a React project and a frontend server.\
Backend: initialize a NestJS project and create empty API endpoints for frontend.\
Data: create a Postgres server, prototype database schema, and interface the dbms with the Backend.

### Milestone 3 - Minimum Viable Product - [(Link to Milestone 3)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/milestones/4#tab-issues)  
**Predicted Timeline:** Sep 25, 2025–Oct 4, 2025  

At this stage, the product will satisfy the functional requirements mandated in [[2](#ref2)] and in the section [functional requirements](#functional-requirements).

### Milestone 4 - Release - [(Link to Milestone 4)](https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/teams/group_7_proj/-/milestones/5#tab-issues)  
**Predicted Timeline:** Oct 4, 2025–Oct 5, 2025  

Now we will complete the remaining sister deliverables; namely:
- Docker container of application
- User Manual
- Commit Records
- Ensuring testing coverage
- Any records of misinterpretation of the design requirements

## References
1. N. Ernst, “Project Overview”, https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/course_code/course_notes/-/blob/master/project/project-overview.md
2. N. Ernst, “Cycle I”, https://gitlab.csc.uvic.ca/courses/2025091/SENG350_COSI/course_code/course_notes/-/blob/master/project/Cycle1.md
