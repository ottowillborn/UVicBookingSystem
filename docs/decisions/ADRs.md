## ADR1: Frontend Framework Selection
Sept. 10th 2025\
Context: Imposed upon the project by the SEng 350 teaching team as part of the application specifications; can choose between ReactJS and NextJS.\
Trade Off: 
| ASR | Option | Pros | Cons |
| :---: | :---: | :---: | :---: |
| Performance | ReactJS | Faster initial development, smaller bundle size for simple applications | Client-side rendering leads to slower initial page loads, poor performance on slow connections |
| Performance | NextJS | Server-side rendering (SSR) provides faster initial page loads, better Core Web Vitals | More complex build process, potentially larger server resource requirements |
| Maintainability | ReactJS | Team has existing experience, simpler architecture, well-understood patterns | Manual configuration for routing, SEO, and performance optimizations |
| Maintainability | NextJS | Built-in conventions reduce architectural decisions, integrated tooling | Learning curve for team, more opinionated framework structure |
| Scalability | ReactJS | Flexible architecture allows custom scaling solutions | Manual implementation of code splitting, lazy loading, and optimization |
| Scalability | NextJS | Built-in code splitting, image optimization, automatic performance optimizations | More complex deployment and server infrastructure requirements | 

Decision: We will develop the frontend using ReactJS and TypeScript. This decision was chosen based on the team’s prior experience using ReactJS.\
Current Status: Accepted.\
Consequences: Slower page loading on poor connections - NextJS supports service-side-rendering (SSR). The scalability of ReactJS is limited compared to NextJS, irrelevant in the known size of this project.

## ADR2: Backend Framework Selection
Context: Imposed upon the project by the SEng 350 teaching team as part of the application specifications; can choose between ExpressJS and NestJS.\
Trade Off: 
| ASR | Option | Pros | Cons |
| :---: | :---: | :---: | :---: |
| Maintainability | NestJS | Strong architectural conventions, built-in dependency injection, modular structure, TypeScript integration | Steeper learning curve, more boilerplate for simple operations|
| Maintainability | ExpressJS | Minimal setup, maximum flexibility, large ecosystem | Lack of conventions leads to inconsistent code structure, manual architecture decisions |
| Performance | NestJS | Built-in optimizations, efficient dependency injection, TypeScript compilation benefits | Additional abstraction layers, larger memory footprint |
| Performance | ExpressJS | Lightweight, minimal overhead, direct control over performance optimizations | Manual implementation of caching, middleware optimization |
| Reliability  | NestJS | Built-in error handling, strong typing, structured exception filters, testing framework integration | Complexity can hide errors, framework dependencies create potential failure points |
| Reliability  | ExpressJS | Simpler debugging, fewer abstraction layers, direct error visibility | Manual error handling implementation, runtime type errors | 

Decision: We will use NestJS for backend development. Shared TypeScript usage between frontend and backend improves consistency and ease of development. It is a well structured modular framework, which will allow for simple and scalable growth.\
Current Status: Accepted\
Consequences: Strong architectural conventions reduce time spent debating code structure. Development may be slower initially while the team becomes familiar with the framework.

## ADR3: DBMS Selection
Context: Imposed upon the project by the SEng 350 teaching team as part of the application specifications; can choose between PostgreSQL and SQLite.\
Trade Off: 
| ASR | Option | Pros | Cons |
| :---: | :---: | :---: | :---: |
| Scalability | PostgreSQL | Handles concurrent users, supports horizontal scaling, advanced indexing, connection pooling | More complex setup, requires dedicated server resources |
| Scalability | SQLite | Zero configuration, embedded database, perfect for small applications | Single-user write access, no network access, limited concurrent performance |
| Reliability | PostgreSQL | ACID compliance, robust transaction handling, proven reliability, backup/recovery tools | ACID compliance, robust transaction handling, proven reliability, backup/recovery tools |
| Reliability | SQLite |  File-based, simple backup (copy file), fewer failure points | Limited transaction isolation, potential corruption with concurrent access |
| Maintainability | PostgreSQL | Industry standard, extensive tooling, team familiarity, rich ecosystem | Additional infrastructure to manage, more complex deployment |
| Maintainability  | SQLite | No server maintenance, simple deployment, embedded with application | Limited tooling, database administration through application code | 


Decision: We will use PostgreSQL with the pg js/ts library for backend integration. Postgres is widely understood among our team members. PostgreSQL was chosen over SQLite because it is a standalone server database; this allows for clear separation of the backend/data layers.\
Current Status: Accepted\
Consequences: PostgreSQL can be cumbersome to set up compared to an integrated DBMS like SQLite, and it requires a server to host the DBMS.


## ADR4: DTO Placement
Context: Where to place DTO classes in the backend for database objects.
| ASR | Option | Pros | Cons |
| :---: | :---: | :---: | :---: |
| Maintainability | Centralized | All in one file / module; easier to manage | possibly importing unnecessary classes |
| Maintainability | Spread amongst services | closer to the relevant service syntactically | modifications to db schema require modifying multiple files |


Decision: We will place all DTO classes in a central `data` folder in the backend.  
Current status: Revised  
Consequences: Central location to find all DTO's, some searching might be required to find the desired DTO.