# ADR1: Frontend Framework Selection  
**Sept. 10th 2025**   
**Context:** Imposed upon the project by the SEng 350 teaching team as part of the application specifications; can choose between ReactJS and NextJS.
**Decision:** We will develop the frontend using ReactJS and TypeScript. This decision was chosen based on the team’s prior experience using ReactJS.  
**Current Status:** Accepted.  
**Consequences:** Slower page loading on poor connections - NextJS supports service-side-rendering (SSR). The scalability of ReactJS is limited compared to NextJS, irrelevant in the known size of this project.  

# ADR2: Backend Framework Selection
**Sept. 10th 2025**  
**Context:** Imposed upon the project by the SEng 350 teaching team as part of the application specifications; can choose between ExpressJS and NestJS.
**Decision:** We will use NestJS for backend development. Shared TypeScript usage between frontend and backend improves consistency and ease of development. It is a well structured modular framework, which will allow for simple and scalable growth.  
**Current Status:** Accepted  
**Consequences:** Strong architectural conventions reduce time spent debating code structure. Development may be slower initially while the team becomes familiar with the framework.
# ADR3: DBMS Selection
**Sept. 10th 2025**  
**Context:** Imposed upon the project by the SEng 350 teaching team as part of the application specifications; can choose between PostgreSQL and SQLite.
**Decision:** We will use PostgreSQL with the `pg` js/ts library for backend integration. Postgres is widely understood among our team members. PostgreSQL was chosen over SQLite because it is a standalone server database; this allows for clear separation of the backend/data layers.   
**Current Status:** Accepted  
**Consequences:** PostgreSQL can be cumbersome to set up compared to an integrated DBMS like SQLite, and it requires a server to host the DBMS.