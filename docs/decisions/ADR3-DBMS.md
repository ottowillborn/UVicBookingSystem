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