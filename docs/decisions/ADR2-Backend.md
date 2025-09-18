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

