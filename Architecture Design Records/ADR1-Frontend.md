## ADR1: Frontend Framework Selection
Sept. 10th 2025\
Context: Imposed upon the project by the SEng 350 teaching team as part of the application specifications; can choose between ReactJS and NextJS.\
Decision: We will develop the frontend using ReactJS and TypeScript. This decision was chosen based on the team’s prior experience using ReactJS.\
Current Status: Accepted.\
Consequences: Slower page loading on poor connections - NextJS supports service-side-rendering (SSR). The scalability of ReactJS is limited compared to NextJS, irrelevant in the known size of this project.
