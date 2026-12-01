// ============================================================
//  STARTER QUESTION BANK
//  The Learning page is driven by `learningSyllabus.js` and
//  `learningContent.js`. These Q&A entries seed lessons for the
//  topics that already have notes. Extend the syllabus there.
// ============================================================

export const subjects = {
  javascript: {
    id: "javascript",
    label: "JavaScript",
    icon: "braces",
    description: "Language fundamentals, async behaviour and the questions that reveal real understanding.",
    questions: [
      {
        id: "js-event-loop",
        level: "Easy",
        question: "Explain the event loop. How do promises differ from setTimeout?",
        oneLiner:
          "Promises run as microtasks after the current synchronous task, while setTimeout runs as a macrotask on the next loop turn.",
        explanation: [
          "JavaScript has one call stack. Synchronous code runs to completion before the event loop checks any queue.",
          "Resolved promise callbacks go to the microtask queue, which drains fully before the next macrotask. A zero-delay setTimeout still waits for that cycle, so promise callbacks appear first.",
        ],
        keyPoints: [
          "Microtasks: promise callbacks, queueMicrotask, MutationObserver",
          "Macrotasks: timers, I/O, UI events",
          "Microtasks always drain before the next macrotask",
        ],
        tip: "Describe it as a loop with one stack and two queues. Interviewers want the ordering, not a textbook definition.",
        diagram: {
          title: "How the event loop drains work",
          nodes: [
            { label: "Call stack", detail: "Runs synchronous code first. It must be empty before queues are checked." },
            { label: "Microtasks", detail: "Promise callbacks and queueMicrotask run here, drained completely after each task." },
            { label: "Macrotasks", detail: "Timers, I/O and UI events wait here. One macrotask runs per loop turn." },
            { label: "Render", detail: "The browser can repaint between tasks once the stack and queues allow it." },
          ],
        },
      },
      {
        id: "js-closures",
        level: "Easy",
        question: "What is a closure, and where have you used one in production?",
        oneLiner:
          "A closure is a function that keeps access to variables from the scope where it was created.",
        explanation: [
          "Functions carry their lexical environment with them. Even after the outer function returns, the inner function can still read and update the captured variables.",
          "In production I use closures for debounced search handlers, module-private state, and configured API clients that capture a base URL and auth headers.",
        ],
        keyPoints: [
          "Created whenever a function is defined inside another function",
          "Captured variables stay alive while the closure exists",
          "Useful for encapsulation, factories and callbacks",
        ],
        tip: "Name a real example, then explain which variable is captured and why it must survive after the outer call.",
      },
      {
        id: "js-var-let-const",
        level: "Easy",
        question: "Compare var, let and const — scope, hoisting and reassignment.",
        oneLiner:
          "var is function-scoped, while let and const are block-scoped; const prevents reassignment but not mutation.",
        explanation: [
          "var is hoisted and initialised as undefined, so it can be referenced before its declaration. let and const are also hoisted, but stay in a temporal dead zone until the declaration is evaluated.",
          "let allows reassignment. const only locks the binding: an object assigned to a const can still be mutated, which is a common follow-up question.",
        ],
        keyPoints: [
          "var: function scope, hoisted with undefined",
          "let and const: block scope, temporal dead zone",
          "const: no reassignment, but objects remain mutable",
        ],
        tip: "Default to const, use let only when reassigning, and avoid var in new code. Then explain the temporal dead zone briefly.",
      },
      {
        id: "js-promise-combinators",
        level: "Medium",
        question: "When would you use Promise.all, allSettled or race?",
        oneLiner:
          "Promise.all fails fast, allSettled waits for every result, and race settles with the first outcome.",
        explanation: [
          "Promise.all is right when every result is required and one failure should stop the workflow — for example loading the data a dashboard needs before rendering.",
          "Promise.allSettled is better when partial success is acceptable, such as syncing several independent services. Promise.race is for timeouts or first-response wins; Promise.any resolves with the first success and ignores rejections.",
        ],
        keyPoints: [
          "all: rejects as soon as one promise rejects",
          "allSettled: always returns status and value or reason for each promise",
          "race: settles with the first promise; any: first fulfilled promise",
        ],
        tip: "Tie each one to a use case you have actually built, especially payment verification or multiple third-party calls.",
        diagram: {
          title: "Choosing the right combinator",
          nodes: [
            { label: "Promise.all", detail: "All results are required. One rejection rejects the whole operation." },
            { label: "Promise.allSettled", detail: "Wait for every result and inspect which ones succeeded. Good for partial failures." },
            { label: "Promise.race", detail: "First settled promise wins. Commonly used to add a timeout." },
            { label: "Promise.any", detail: "First fulfilled promise wins; rejections are ignored unless all fail." },
          ],
        },
      },
      {
        id: "js-async-errors",
        level: "Hard",
        question: "How do you handle errors across async/await and Promise chains?",
        oneLiner:
          "Use try/catch around awaited calls, keep one terminal catch in promise chains, and map errors into consistent API responses.",
        explanation: [
          "With async/await I wrap the awaited call in try/catch, then rethrow a typed error when the caller needs to react differently. This keeps control flow readable instead of nesting .catch handlers.",
          "In Express, I forward errors to a central error middleware that maps known error types to status codes. That prevents stack traces leaking to clients and keeps every endpoint returning the same shape.",
        ],
        keyPoints: [
          "Never swallow an error without logging or converting it",
          "Use one terminal catch in promise chains, not several",
          "Centralise HTTP error mapping in the API layer",
        ],
        tip: "Interviewers like hearing about production behaviour: what the user sees, what gets logged, and whether the request can be retried safely.",
      },
    ],
  },

  react: {
    id: "react",
    label: "React",
    icon: "component",
    description: "Rendering, state and component patterns used in real interfaces.",
    questions: [
      {
        id: "react-keys",
        level: "Easy",
        question: "Why are keys important in React lists?",
        oneLiner:
          "Keys give React a stable identity for each item so state and DOM nodes stay attached to the right row during updates.",
        explanation: [
          "Without keys React reconciles by position. When an item is inserted or reordered, component state can end up attached to a different row — a classic bug with inputs inside lists.",
          "I use a database ID whenever possible. Array indexes are acceptable only for static lists that never reorder, and even then an ID is safer.",
        ],
        keyPoints: [
          "Keys must be unique among siblings",
          "Stable IDs preserve state across reorders",
          "Avoid random keys — they force remounts on every render",
        ],
        tip: "Mention a concrete symptom, such as a checked checkbox jumping to the wrong row after a delete.",
      },
      {
        id: "react-useeffect",
        level: "Medium",
        question: "When should logic live in useEffect, and when should it not?",
        oneLiner:
          "Effects are for syncing with external systems; derived values and event-driven work belong in render or event handlers.",
        explanation: [
          "I use useEffect for subscriptions, timers, network requests that are not handled by a data library, and imperative DOM APIs. The effect should synchronise React with something outside React.",
          "If an effect only copies props into state, the value should usually be derived during render or lifted. Moving logic into the event handler also avoids extra render cycles and stale closures.",
        ],
        keyPoints: [
          "Effect = synchronise with an external system",
          "Derived values: compute during render, no effect needed",
          "Always clean up subscriptions and timers",
        ],
        tip: "Say what the dependency array represents, and mention the cleanup function before they ask.",
      },
      {
        id: "react-performance",
        level: "Hard",
        question: "How do you find and fix a slow React screen?",
        oneLiner:
          "Profile first, fix unnecessary re-renders and expensive work, then verify the improvement with the same measurement.",
        explanation: [
          "I start with the React Profiler to see which components re-render and why. Common causes are unstable props, expensive derived data and state placed too high in the tree.",
          "Fixes include splitting components, memoising only where it measurably helps, virtualising long lists and moving heavy work to the server. I avoid adding memo everywhere because it adds complexity without a guaranteed win.",
        ],
        keyPoints: [
          "Measure before optimising",
          "Move state down instead of memoising everything",
          "Virtualise long lists and paginate server data",
        ],
        tip: "Frame the answer as a debugging story: symptom, measurement, change, verification.",
        diagram: {
          title: "A practical performance loop",
          nodes: [
            { label: "Measure", detail: "Use the React Profiler and browser performance panel to find the slow component or task." },
            { label: "Locate", detail: "Check re-render causes, unstable props, expensive filters and large lists." },
            { label: "Fix", detail: "Split components, move state down, virtualise lists, or move work to the server." },
            { label: "Verify", detail: "Re-run the same measurement so the improvement is proven, not assumed." },
          ],
        },
      },
    ],
  },

  typescript: {
    id: "typescript",
    label: "TypeScript",
    icon: "file-code",
    description: "Types that make API contracts, state and component props safer to change.",
    questions: [
      {
        id: "ts-interface-type",
        level: "Easy",
        question: "When do you use an interface versus a type alias?",
        oneLiner:
          "Use interfaces for extendable object shapes and type aliases for unions, tuples and composed utility types.",
        explanation: [
          "Interfaces describe object contracts and can be extended or implemented by classes. They are a natural fit for props, API models and public contracts.",
          "Type aliases can express anything, including unions and mapped types. In practice consistency matters more than the distinction; I pick the form that matches the intent.",
        ],
        keyPoints: [
          "interface: object shape, declaration merging available",
          "type: unions, tuples, conditional and mapped types",
          "Both can describe function signatures",
        ],
        tip: "Do not claim one is always better. Explain the trade-off and say what your team convention is.",
      },
      {
        id: "ts-generics",
        level: "Medium",
        question: "Explain generics with a practical example.",
        oneLiner:
          "Generics let code work with a type supplied by the caller while preserving that type through the function.",
        explanation: [
          "A generic is a placeholder for a type. Instead of accepting any and losing information, the function records what the caller passed in and returns that same type.",
          "A typical example is an API helper: request<T>(url): Promise<T>. Callers get autocomplete and compile-time checks without casting at every call site. Constraints such as T extends { id: string } keep it safe.",
        ],
        keyPoints: [
          "Preserves type information through a function or component",
          "Constraints narrow what the generic can be",
          "Avoid generics when a concrete type is clearer",
        ],
        tip: "Show a before/after: any at the call site versus a typed generic helper.",
      },
      {
        id: "ts-discriminated-union",
        level: "Hard",
        question: "How do discriminated unions make state safer?",
        oneLiner:
          "A shared literal field lets TypeScript narrow the union so impossible state and missing fields cannot compile.",
        explanation: [
          "Each variant carries a literal status such as idle, loading, success or error. Checking status narrows the type, so success data is only available on the success variant.",
          "This removes combinations like loading with data and an error at the same time. Reducers and API state machines become much easier to reason about, and exhaustive checks catch new variants at compile time.",
        ],
        keyPoints: [
          "One shared literal discriminant per variant",
          "Narrowing exposes only the fields valid for that variant",
          "Add an exhaustive default check with never",
        ],
        tip: "Use a request-state example from real UI: idle, loading, success, error. It is instantly understandable.",
        diagram: {
          title: "A request state machine",
          nodes: [
            { label: "idle", detail: "No request started. No data and no error are available." },
            { label: "loading", detail: "Request in flight. The UI can show a skeleton or spinner." },
            { label: "success", detail: "Data is present. Error is impossible in this variant." },
            { label: "error", detail: "A typed failure is present. Data is impossible in this variant." },
          ],
        },
      },
    ],
  },

  node: {
    id: "node",
    label: "Node.js & APIs",
    icon: "server",
    description: "Express, authentication, validation and API design behind production systems.",
    questions: [
      {
        id: "node-middleware",
        level: "Easy",
        question: "What is middleware in Express, and how do you structure it?",
        oneLiner:
          "Middleware is a function with access to req, res and next that runs in order for cross-cutting concerns.",
        explanation: [
          "Each middleware can read or modify the request, end the response, or call next to continue. Order matters because the chain runs top to bottom.",
          "I keep middleware single-purpose: body parsing, authentication, validation and error handling. A final error handler maps thrown errors to consistent responses so controllers stay focused on business logic.",
        ],
        keyPoints: [
          "Signature: (req, res, next)",
          "Order determines behaviour",
          "Error middleware has four arguments and runs last",
        ],
        tip: "Draw the chain with your hands or on paper: request, auth, validation, controller, error handler.",
        diagram: {
          title: "A production middleware chain",
          nodes: [
            { label: "Request", detail: "Incoming HTTP request enters Express." },
            { label: "Auth", detail: "Verify the token, attach the user, reject unauthorised requests." },
            { label: "Validate", detail: "Check body, params and query against a schema before business logic." },
            { label: "Controller", detail: "Run the use case and return a consistent response." },
            { label: "Error handler", detail: "Catch thrown errors and map them to status codes without leaking internals." },
          ],
        },
      },
      {
        id: "node-jwt",
        level: "Medium",
        question: "Walk through a JWT authentication flow with role-based access.",
        oneLiner:
          "The server verifies credentials, issues a signed token with user and role claims, then checks that signature and role on protected routes.",
        explanation: [
          "The client posts credentials over HTTPS. The server compares the password with its hash, then signs a short-lived access token containing the user ID and role.",
          "Protected routes verify the signature, attach the user to the request and check the role before the controller runs. Refresh tokens, when used, are stored securely and rotated to limit replay.",
        ],
        keyPoints: [
          "Never store plain-text passwords — hash with bcrypt or argon2",
          "Verify signature and expiry on every protected request",
          "Authorise by role after authentication, not instead of it",
        ],
        tip: "Separate authentication (who you are) from authorisation (what you may do). Interviewers listen for that distinction.",
        diagram: {
          title: "JWT request lifecycle",
          nodes: [
            { label: "Login", detail: "Client sends credentials over HTTPS." },
            { label: "Verify", detail: "Server checks the password hash and user status." },
            { label: "Issue token", detail: "Server signs a short-lived JWT with user ID and role." },
            { label: "Protected call", detail: "Client sends the token in the Authorization header." },
            { label: "Role check", detail: "Server verifies the signature and confirms the role before running the controller." },
          ],
        },
      },
      {
        id: "node-rest",
        level: "Hard",
        question: "How do you design a clean REST endpoint for a resource?",
        oneLiner:
          "Start from the resource and its relationships, then map actions to HTTP methods, status codes and a consistent response shape.",
        explanation: [
          "A list endpoint needs pagination, filtering and a stable sort. Writes validate input at the edge and return the created or updated resource so the client does not need a second request.",
          "Business rules live in a service layer rather than the route handler. That keeps controllers thin, makes the logic testable, and keeps URLs noun-based instead of exposing actions.",
        ],
        keyPoints: [
          "Nouns in URLs, verbs in HTTP methods",
          "Paginate lists and document filter/sort parameters",
          "Use meaningful status codes and one error shape",
        ],
        tip: "Pick one endpoint from a real project and walk through request, validation, service, database and response.",
      },
    ],
  },

  databases: {
    id: "databases",
    label: "Databases & SQL",
    icon: "database",
    description: "Schema design, indexes and transactions for production data.",
    questions: [
      {
        id: "db-normalisation",
        level: "Easy",
        question: "Why normalise a schema, and when would you denormalise?",
        oneLiner:
          "Normalisation removes duplicated data so updates stay consistent; denormalise deliberately for read-heavy paths.",
        explanation: [
          "Users, bookings and payments each live in one place with foreign keys between them. That avoids updating the same fact in several rows and makes integrity constraints meaningful.",
          "I denormalise only with a measured reason, such as storing a computed order total or a display name on a snapshot record. The duplication must be intentional and kept in sync.",
        ],
        keyPoints: [
          "Normalise writes and relationships first",
          "Denormalise for measured read performance",
          "Foreign keys and constraints protect integrity",
        ],
        tip: "Give a concrete example from your schema, such as separating users from role assignments.",
      },
      {
        id: "db-indexes",
        level: "Medium",
        question: "How do indexes speed up queries, and what is the cost?",
        oneLiner:
          "An index lets the database find rows without a full scan; the trade-off is extra storage and slower writes.",
        explanation: [
          "Indexes are usually B-trees that map column values to row locations, which helps filters, joins and sorting. Without one, the database may scan every row.",
          "Every insert, update and delete must maintain the index, so I index foreign keys and frequent filter columns rather than every column. Composite indexes follow the query's column order.",
        ],
        keyPoints: [
          "Index columns used in filters, joins and ORDER BY",
          "Composite index order matters",
          "Unused indexes slow down writes",
        ],
        tip: "Mention EXPLAIN or query plans — it shows you diagnose instead of guessing.",
        diagram: {
          title: "How an index lookup works",
          nodes: [
            { label: "Query", detail: "A WHERE clause filters on an indexed column." },
            { label: "Index", detail: "The B-tree is searched instead of scanning the table." },
            { label: "Row pointer", detail: "The index points to the matching row location." },
            { label: "Fetch", detail: "The database reads the row and returns it." },
          ],
        },
      },
      {
        id: "db-transactions",
        level: "Hard",
        question: "When do you reach for a transaction?",
        oneLiner:
          "Use a transaction whenever multiple writes must succeed or fail together to keep data consistent.",
        explanation: [
          "Creating an order and its payment record is a classic example. If the second write fails without a transaction, the database is left with a partial state.",
          "Transactions provide atomicity, and the isolation level controls how concurrent readers and writers see each other. I keep them short and avoid external network calls inside them.",
        ],
        keyPoints: [
          "Atomicity: all writes commit or none do",
          "Isolation level changes concurrency behaviour",
          "Keep transactions short; no external calls inside",
        ],
        tip: "Say what would break without the transaction. That makes the reasoning concrete.",
      },
    ],
  },

  "system-design": {
    id: "system-design",
    label: "System Design",
    icon: "network",
    description: "Practical trade-offs for APIs, caching, scale and reliability.",
    questions: [
      {
        id: "sd-scaling",
        level: "Easy",
        question: "What is the difference between vertical and horizontal scaling?",
        oneLiner:
          "Vertical scaling makes one machine bigger; horizontal scaling adds more machines behind a load balancer.",
        explanation: [
          "Vertical scaling is simple and works until the machine hits a limit or becomes a single point of failure. It often requires downtime to resize.",
          "Horizontal scaling adds stateless instances, which improves availability and lets you grow gradually. It introduces load balancing, shared sessions or tokens, and more operational complexity.",
        ],
        keyPoints: [
          "Vertical: bigger server, simpler, limited ceiling",
          "Horizontal: more servers, resilient, needs stateless design",
          "Start simple and scale when measurements justify it",
        ],
        tip: "For a small business app, vertical scaling plus a good index is often the honest answer. Do not over-engineer.",
        diagram: {
          title: "Two ways to add capacity",
          nodes: [
            { label: "Vertical", detail: "Increase CPU and RAM on the existing server. Simple, but still one failure point." },
            { label: "Load balancer", detail: "Place a balancer in front of multiple app instances." },
            { label: "App instances", detail: "Stateless servers can be added or removed as traffic changes." },
            { label: "Shared state", detail: "Sessions, uploads and caches move to shared services such as Redis or object storage." },
          ],
        },
      },
      {
        id: "sd-caching",
        level: "Medium",
        question: "Where would you add caching in a typical web application?",
        oneLiner:
          "Cache at the layer with the clearest hit rate, and always define invalidation and a database fallback.",
        explanation: [
          "Public content can be cached at the CDN or HTTP layer. Expensive repeated queries can use Redis or an in-memory cache. Client-side data libraries cache responses for the session.",
          "The hard part is invalidation. Every cache needs a TTL or an explicit invalidation event, plus a safe fallback when the cache is empty or unavailable.",
        ],
        keyPoints: [
          "CDN for public assets and pages",
          "Redis for shared, expensive query results",
          "TTL or explicit invalidation, never stale forever",
        ],
        tip: "Say what you would measure first: query frequency, hit rate and how stale the data is allowed to be.",
        diagram: {
          title: "Caching layers from the user inward",
          nodes: [
            { label: "Browser", detail: "Caches assets and, with a data library, recent API responses." },
            { label: "CDN", detail: "Serves public static content close to the user." },
            { label: "Redis", detail: "Shared cache for expensive or repeated server-side reads." },
            { label: "Database", detail: "Source of truth. Cache misses fall back here safely." },
          ],
        },
      },
      {
        id: "sd-idempotency",
        level: "Medium",
        question: "Why does idempotency matter for payments, and how do you implement it?",
        oneLiner:
          "Retries and double clicks can charge twice; an idempotency key lets the server return the original result instead.",
        explanation: [
          "A client generates a unique key per payment attempt and sends it with the request. The server stores the key and outcome under a unique constraint.",
          "If the same key arrives again, the server returns the stored result instead of charging again. This works alongside server-side verification of the gateway response.",
        ],
        keyPoints: [
          "Unique key per logical payment attempt",
          "Store key plus outcome, not just the key",
          "Verify the gateway response server-side",
        ],
        tip: "Connect it to a real payment integration — Razorpay or M-Pesa — and mention what happens on a network timeout.",
        diagram: {
          title: "Idempotent payment request",
          nodes: [
            { label: "Request + key", detail: "Client sends the amount and a unique idempotency key." },
            { label: "Key exists?", detail: "Server checks the unique key before calling the gateway." },
            { label: "Replay", detail: "If the key exists, return the stored outcome without charging again." },
            { label: "Process", detail: "Otherwise charge, store the key and outcome, then respond." },
          ],
        },
      },
      {
        id: "sd-slow-api",
        level: "Hard",
        question: "An API is getting slow under load. How do you approach it?",
        oneLiner:
          "Measure p95 latency and slow queries first, then fix the biggest bottleneck before adding infrastructure.",
        explanation: [
          "I check p95 latency, error rate and slow query logs. Common causes are missing indexes, N+1 queries, unbounded lists and synchronous work that belongs in a background job.",
          "After fixing the query path I consider pagination, caching repeated reads and moving slow work to a queue. Horizontal scaling comes last, because it multiplies an inefficient design.",
        ],
        keyPoints: [
          "Measure p95, not averages",
          "Look for N+1 queries and missing indexes",
          "Move slow work to background jobs",
        ],
        tip: "Walk through one real slowdown you debugged, including the metric that proved the fix.",
        diagram: {
          title: "Debugging a slow endpoint",
          nodes: [
            { label: "Measure", detail: "Check p95 latency, error rate and which endpoint is slow." },
            { label: "Profile", detail: "Inspect query plans, N+1 queries and external calls." },
            { label: "Fix the path", detail: "Add indexes, paginate, batch queries, cache repeated reads." },
            { label: "Offload", detail: "Move slow or retryable work to a background queue." },
            { label: "Scale", detail: "Add instances or replicas only after the path is efficient." },
          ],
        },
      },
    ],
  },

  behavioural: {
    id: "behavioural",
    label: "Behavioural & HR",
    icon: "message",
    description: "Short, honest stories about ownership, teamwork and production work.",
    questions: [
      {
        id: "bh-intro",
        level: "Easy",
        question: "Tell me about yourself.",
        oneLiner:
          "A 60-second pitch: current role, strongest production work, and the kind of role you want next.",
        explanation: [
          "I am a full-stack developer with 2.5+ years building production applications. At Xperts Tech Sphere I work on MetaHealth, a multi-role hospital management system across React, TypeScript, Node.js and MySQL.",
          "Before that I shipped 45+ secured APIs and payment-enabled platforms at TTL Engineering, including Razorpay and M-Pesa integrations. I am looking for a backend-heavy full-stack role where I can own features end to end.",
        ],
        keyPoints: [
          "Current role and product",
          "One measurable proof point",
          "What you want next",
        ],
        tip: "Keep it under a minute and stop talking. Let them ask the follow-up they find interesting.",
      },
      {
        id: "bh-ownership",
        level: "Easy",
        question: "Describe a feature you owned end to end.",
        oneLiner:
          "Pick one feature, state the problem, then cover UI, API, database, verification and what happened after launch.",
        explanation: [
          "I owned booking and payment flows on a live wellness platform: the React screens, API endpoints, database writes and gateway verification.",
          "I handled validation and failure states, tested with real transactions, and fixed production issues after launch. It taught me to design for retries and unclear states, not just the happy path.",
        ],
        keyPoints: [
          "Problem and user impact",
          "Your specific decisions across the stack",
          "Result, including what you fixed after launch",
        ],
        tip: "Use 'I' for your decisions and 'we' for team context. Interviewers are assessing your ownership, not the team's.",
      },
      {
        id: "bh-conflict",
        level: "Medium",
        question: "How do you handle disagreement about a technical decision?",
        oneLiner:
          "Make the trade-off explicit, ask for missing constraints, and commit fully once the decision is made.",
        explanation: [
          "I try to turn a preference into a trade-off: what each option costs in time, maintenance and risk. Then I ask which constraint matters most to the team.",
          "If the decision still goes another way, I commit to it and help make it work. On a small team, disagreeing well matters more than being right.",
        ],
        keyPoints: [
          "Focus on constraints, not personalities",
          "Use evidence or a small spike where possible",
          "Commit after the decision is made",
        ],
        tip: "Avoid making yourself the hero or the victim. Show that the outcome improved because of the conversation.",
      },
      {
        id: "bh-incident",
        level: "Hard",
        question: "Tell me about a production issue you handled.",
        oneLiner:
          "Explain the symptom, how you contained it, the root cause, and the change that prevented a repeat.",
        explanation: [
          "A good answer follows a timeline: detection, impact, containment, root cause and prevention. Keep the technical detail concrete but proportionate to the interviewer's role.",
          "I mention what I would monitor or test differently next time. That shows maturity beyond simply fixing the immediate error.",
        ],
        keyPoints: [
          "State user impact honestly",
          "Explain containment before the fix",
          "End with a prevention or monitoring change",
        ],
        tip: "Do not invent a dramatic outage. A small, real bug with a clear lesson is more credible.",
      },
    ],
  },
};
