## ADR3: DBMS Selection
Context: Imposed upon the project by the SEng 350 teaching team as part of the application specifications; can choose between PostgreSQL and SQLite.\
Decision: We will use PostgreSQL with the pg js/ts library for backend integration. Postgres is widely understood among our team members. PostgreSQL was chosen over SQLite because it is a standalone server database; this allows for clear separation of the backend/data layers.\
Current Status: Accepted\
Consequences: PostgreSQL can be cumbersome to set up compared to an integrated DBMS like SQLite, and it requires a server to host the DBMS.