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
