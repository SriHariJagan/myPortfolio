import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Express architecture",
    prompt: "How is Express structured, and what does it actually add to Node's HTTP server?",
    summary:
      "Express is a thin layer over http that adds routing, middleware composition and request/response helpers, while staying unopinionated about structure.",
    analogy:
      "A bare kitchen with good knives versus a workbench with labelled stations: Express organises the tools but does not cook the meal.",
    explanation: [
      "An app is a middleware stack. Each layer receives req, res and next, and either responds or passes control onward. Routers are sub-stacks mounted at a path prefix.",
      "Express deliberately omits structure, so teams choose their own layers: routes, controllers, services and data access. That freedom is why conventions matter.",
    ],
    example: ex(
      "The smallest complete app",
      `import express from "express";

const app = express();

app.use(express.json());                 // built-in middleware

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use((req, res) => {
  res.status(404).json({ error: "not found" });
});

app.listen(3000);`,
      "Everything is middleware or a route handler on one stack",
      "javascript"
    ),
    scenarios: [
      sc(
        "API services",
        "A JSON API needs routing and parsing.",
        "Express covers the common path with minimal ceremony."
      ),
      sc(
        "Layered apps",
        "Business logic must stay out of handlers.",
        "Express provides the transport; you add the layers."
      ),
      sc(
        "Large codebases",
        "Routes grow without structure.",
        "Mount routers per domain to keep files small."
      ),
    ],
    keyPoints: [
      "Thin layer over http",
      "App is a middleware stack",
      "Unopinionated: you own the structure",
    ],
    tip:
      "Say Express is 'routing plus middleware', not a framework that dictates architecture.",
  },
  {
    topic: "Routing",
    prompt: "How does Express routing work, and how do you keep it maintainable?",
    summary:
      "Routing maps an HTTP method and path pattern to handlers, with route parameters, query strings and router-level mounting for modularity.",
    analogy:
      "A switchboard: each extension number routes a call to the right desk, and department prefixes group extensions together.",
    explanation: [
      "app.get, post and friends register handlers in order; the first matching route that responds wins. Route params come from the path, query params from the URL string.",
      "Mount an express.Router at a prefix to split domains. Keep handlers thin and move logic to services; order matters for overlapping patterns.",
    ],
    example: ex(
      "A mounted router",
      `import { Router } from "express";

const users = Router();

users.get("/", listUsers);          // GET /users
users.get("/:id", getUser);         // GET /users/42
users.post("/", createUser);        // POST /users

app.use("/users", users);

function getUser(req, res) {
  res.json({ id: req.params.id });
}`,
      "The router owns its prefix and its handlers",
      "javascript"
    ),
    scenarios: [
      sc(
        "Domain modules",
        "Users, orders and payments in one app.",
        "One router per domain keeps route files navigable."
      ),
      sc(
        "Nested resources",
        "Comments belong to a post.",
        "Mount a comments router under /posts/:postId/comments."
      ),
      sc(
        "Route conflicts",
        "A catch-all swallows real routes.",
        "Register specific routes before wildcards."
      ),
    ],
    keyPoints: [
      "Method plus path selects a handler",
      "Params come from path, query from URL",
      "Mount routers per domain",
    ],
    tip:
      "Mention ordering. Express matches in registration order, so specific routes must come first.",
  },
  {
    topic: "Middleware",
    prompt: "What is middleware in Express, and how does it compose?",
    summary:
      "Middleware is a function with req, res and next that runs in order, can modify the request, end the response, or pass control to the next layer.",
    analogy:
      "An airport security line: each checkpoint inspects, stamps, or stops you, then sends you to the next one.",
    explanation: [
      "Calling next() continues the chain; not calling it and not responding hangs the request. Calling next(error) jumps to error middleware.",
      "Order defines behaviour: body parsing before validation, auth before protected routes, routes before the 404 handler. Middleware is where cross-cutting concerns live.",
    ],
    example: ex(
      "A composed pipeline",
      `app.use(requestId);          // attach an id
app.use(express.json());      // parse JSON bodies
app.use(logRequests);         // log after response
app.use("/api", apiRoutes);   // domain routes
app.use(notFound);            // 404
app.use(errorHandler);        // last, four arguments

function requestId(req, res, next) {
  req.id = crypto.randomUUID();
  res.setHeader("x-request-id", req.id);
  next();
}`,
      "Each layer is independent and ordered",
      "javascript"
    ),
    scenarios: [
      sc(
        "Cross-cutting concerns",
        "Logging, auth and tracing apply to many routes.",
        "Middleware avoids repeating them in every handler."
      ),
      sc(
        "Request enrichment",
        "Handlers need the current user.",
        "Auth middleware attaches req.user once."
      ),
      sc(
        "Debugging hangs",
        "A request never returns.",
        "Someone forgot next() or a response."
      ),
    ],
    keyPoints: [
      "req, res, next signature",
      "next() continues; next(err) jumps to errors",
      "Order defines behaviour",
    ],
    tip:
      "Say middleware is a stack, not a list of independent hooks. Order is part of the contract.",
    diagram: flow("Middleware chain", [
      ["Request", "Enters the stack."],
      ["Parse", "Body and cookies are decoded."],
      ["Auth", "Identify and authorise."],
      ["Handler", "Produces the response."],
      ["Error", "Catches anything thrown or passed."],
    ]),
  },
  {
    topic: "Custom middleware",
    prompt: "How do you write reusable custom middleware?",
    summary:
      "Custom middleware is a factory that returns a req/res/next function, closing over configuration, so it can be reused and tested independently.",
    analogy:
      "A configurable stamp at a checkpoint: you set the text once, then apply it to every visitor.",
    explanation: [
      "Wrap configuration in an outer function and return the middleware. Keep it single-purpose, always call next or respond, and handle async errors explicitly.",
      "Put reusable middleware in its own module and test it with a fake req/res. Avoid hidden coupling to app state.",
    ],
    example: ex(
      "A configurable rate limiter",
      `export function rateLimit({ max, windowMs }) {
  const hits = new Map();

  return function limiter(req, res, next) {
    const key = req.ip;
    const now = Date.now();
    const entry = hits.get(key) ?? { count: 0, reset: now + windowMs };

    if (now > entry.reset) {
      entry.count = 0;
      entry.reset = now + windowMs;
    }

    entry.count += 1;
    hits.set(key, entry);

    if (entry.count > max) {
      res.setHeader("retry-after", Math.ceil((entry.reset - now) / 1000));
      return res.status(429).json({ error: "too many requests" });
    }

    next();
  };
}

app.use(rateLimit({ max: 100, windowMs: 60000 }));`,
      "Configuration stays at the mount site; logic is reusable",
      "javascript"
    ),
    scenarios: [
      sc(
        "Multi-tenant apps",
        "Limits differ per plan.",
        "Pass the plan limits into the factory."
      ),
      sc(
        "Feature flags",
        "Some routes are gated.",
        "A flag middleware short-circuits before the handler."
      ),
      sc(
        "Testing",
        "Middleware must be unit tested.",
        "A pure factory with fake req/res is easy to test."
      ),
    ],
    keyPoints: [
      "Factory pattern for configuration",
      "Single purpose per middleware",
      "Always next() or respond",
    ],
    tip:
      "Return a named function so stack traces and logs show which middleware failed.",
  },
  {
    topic: "Request lifecycle",
    prompt: "What is the full lifecycle of an Express request?",
    summary:
      "A request is parsed by Node, enters the middleware stack, runs matching layers in order, produces one response, then triggers finish and close events.",
    analogy:
      "A package moving through a sorting facility: intake, checkpoints, the right bay, dispatch, then the receipt is filed.",
    explanation: [
      "Node emits the request; Express builds req and res wrappers and walks the stack. The first layer to call res.send ends the chain; later layers cannot change the response.",
      "After the response, finish fires; close fires when the connection closes, including aborts. Cleanup and logging should listen to these, not assume the handler ran to completion.",
    ],
    example: ex(
      "Observe the real lifecycle",
      `app.use((req, res, next) => {
  const start = performance.now();

  res.on("finish", () => {
    console.log(req.method, req.originalUrl, res.statusCode,
      Math.round(performance.now() - start) + "ms");
  });

  res.on("close", () => {
    if (!res.writableEnded) console.log("client aborted", req.originalUrl);
  });

  next();
});`,
      "finish means sent; close also catches aborts",
      "javascript"
    ),
    scenarios: [
      sc(
        "Latency metrics",
        "Track response time per route.",
        "Measure from entry to the finish event."
      ),
      sc(
        "Aborted requests",
        "Clients disconnect early.",
        "Stop expensive work on close."
      ),
      sc(
        "Response bugs",
        "Headers are sent twice.",
        "A second send after the first throws or logs a warning."
      ),
    ],
    keyPoints: [
      "One request, one response",
      "finish after send, close on abort",
      "Layers run in registration order",
    ],
    tip:
      "Mention res.on('close') for aborted clients. It is the detail most candidates miss.",
    diagram: flow("Request lifecycle", [
      ["Socket", "Node parses the HTTP request."],
      ["Stack", "Middleware runs in order."],
      ["Handler", "Business logic executes."],
      ["Response", "One send ends the chain."],
      ["finish/close", "Metrics and cleanup run."],
    ]),
  },
  {
    topic: "Request validation",
    prompt: "Where should request validation happen, and what should it return?",
    summary:
      "Validate at the boundary before business logic, using a schema library, reject unknown or malformed input with a 400, and pass clean typed data inward.",
    analogy:
      "A customs desk: documents are checked at the border, and only valid goods enter the country.",
    explanation: [
      "Validate body, query and params together. Libraries such as Zod, Joi or express-validator parse and coerce, producing either clean data or structured errors.",
      "Do not trust client-side validation. Reject rather than silently coerce ambiguous values, and cap sizes to prevent abuse.",
    ],
    example: ex(
      "Schema validation with Zod",
      `import { z } from "zod";

const CreateUser = z.object({
  email: z.string().email(),
  age: z.number().int().min(13).max(120),
  name: z.string().trim().min(1).max(100),
});

app.post("/users", (req, res, next) => {
  const parsed = CreateUser.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: "invalid request",
      issues: parsed.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      })),
    });
  }

  return createUser(parsed.data, res, next);  // clean, typed data
});`,
      "Invalid input never reaches the service layer",
      "javascript"
    ),
    scenarios: [
      sc(
        "Public APIs",
        "Untrusted clients send arbitrary JSON.",
        "Schema validation blocks malformed and extra fields."
      ),
      sc(
        "Security",
        "Attackers probe for type confusion.",
        "Coercion rules are explicit, not accidental."
      ),
      sc(
        "Developer experience",
        "Clients need actionable errors.",
        "Return field-level messages, not a generic 400."
      ),
    ],
    keyPoints: [
      "Validate at the boundary",
      "Reject with 400 and field details",
      "Never trust client validation",
    ],
    tip:
      "Say 'parse, do not just validate'. Parsing gives you clean typed data to pass inward.",
  },
  {
    topic: "Error middleware",
    prompt: "How does Express error-handling middleware work?",
    summary:
      "Error middleware has four parameters (err, req, res, next); it runs when next(error) is called or a handler throws, and must be registered after routes.",
    analogy:
      "A complaint desk at the end of the hall: every unresolved issue is routed there, and one team decides the official response.",
    explanation: [
      "Express skips normal middleware once an error is passed and looks for the next four-argument handler. Async handlers must catch and forward, because rejected promises are not caught automatically in older Express versions.",
      "Map domain errors to status codes in one place, log with context, and never leak stack traces or internal messages to clients in production.",
    ],
    example: ex(
      "One place to translate errors",
      `app.use(async (req, res, next) => {
  try {
    await handler(req, res);
  } catch (error) {
    next(error);   // forward async failures
  }
});

app.use((err, req, res, next) => {
  const status = err.status ?? 500;

  if (status >= 500) {
    req.log.error({ err, requestId: req.id }, "request failed");
  }

  res.status(status).json({
    error: status >= 500 ? "internal error" : err.message,
    requestId: req.id,
  });
});`,
      "Clients get a safe message; logs keep the details",
      "javascript"
    ),
    scenarios: [
      sc(
        "Consistent errors",
        "Every route formats failures differently.",
        "Central middleware standardises the response shape."
      ),
      sc(
        "Security",
        "Stack traces leak internals.",
        "Sanitise 5xx responses in production."
      ),
      sc(
        "Observability",
        "Errors need correlation.",
        "Log the request id with the error."
      ),
    ],
    keyPoints: [
      "Four parameters mark error middleware",
      "Register it last",
      "Forward async errors explicitly",
    ],
    tip:
      "Mention the async gap. A rejected promise in a handler is not automatically routed to error middleware.",
  },
  {
    topic: "REST API principles",
    prompt: "What makes an API RESTful, and where do real APIs compromise?",
    summary:
      "REST models resources with stable URLs, uses HTTP methods for intent, is stateless per request, and lets representations carry links and cache metadata.",
    analogy:
      "A library catalogue: every book has a stable call number, and you use standard operations to fetch or update it.",
    explanation: [
      "Resources are nouns (/orders/42), methods are verbs (GET, POST, PATCH, DELETE). Statelessness means each request carries its own auth and context.",
      "Pure REST is rare in practice. Most 'REST' APIs are pragmatic RPC-ish resource APIs; document conventions and stay consistent rather than chasing purity.",
    ],
    example: ex(
      "Resource-oriented routes",
      `GET    /orders           list (filter, paginate)
POST   /orders           create
GET    /orders/:id       read one
PATCH  /orders/:id       partial update
DELETE /orders/:id       remove
GET    /orders/:id/items nested collection

// Not resource-oriented:
POST /getOrder
POST /updateOrderStatus`,
      "Nouns in the path, intent in the method",
      "javascript"
    ),
    scenarios: [
      sc(
        "Public API",
        "Third parties integrate.",
        "Predictable resources and methods reduce support load."
      ),
      sc(
        "Caching",
        "Reads dominate.",
        "GET responses can be cached and retried safely."
      ),
      sc(
        "Mobile clients",
        "Networks are unreliable.",
        "Stateless requests can be retried without hidden session state."
      ),
    ],
    keyPoints: [
      "Resources as nouns, methods as verbs",
      "Stateless requests",
      "Consistency beats purity",
    ],
    tip:
      "Do not claim every API must be pure REST. Say what you gain: predictability, caching and statelessness.",
  },
  {
    topic: "HTTP methods",
    prompt: "What are the HTTP methods, and which properties do they guarantee?",
    summary:
      "Methods express intent: GET reads, POST creates, PUT replaces, PATCH partially updates, DELETE removes; GET, HEAD, PUT and DELETE should be idempotent.",
    analogy:
      "Buttons on a machine: read, create, replace, adjust, remove. Pressing read or remove twice should not change the outcome.",
    explanation: [
      "Safe methods do not change state; idempotent methods produce the same result when repeated. POST is neither, which is why retrying it needs idempotency keys.",
      "PATCH is not required to be idempotent, but well-designed patches usually are. Use PUT when the client sends the full representation.",
    ],
    example: ex(
      "Method semantics in practice",
      `GET    /users/7        safe, idempotent, cacheable
PUT    /users/7        replace the whole user
PATCH  /users/7        send only changed fields
DELETE /users/7        idempotent: second call is still gone
POST   /users          create; repeated calls create duplicates

// Guard a retryable POST with an idempotency key:
POST /payments
Idempotency-Key: 8f14e45f-ceea-467f-a8f0-2f3d1c9b7a11`,
      "Retries are safe only where the method allows them",
      "javascript"
    ),
    scenarios: [
      sc(
        "Retries",
        "A gateway retries a timed-out request.",
        "Idempotent methods are safe; POST needs a key."
      ),
      sc(
        "Caching",
        "CDNs cache reads.",
        "Only safe methods are cached by default."
      ),
      sc(
        "Client design",
        "A form updates one field.",
        "PATCH avoids sending and overwriting the whole record."
      ),
    ],
    keyPoints: [
      "Safe: no state change",
      "Idempotent: repeat has the same effect",
      "POST retries need an idempotency key",
    ],
    tip:
      "Learn the two words: safe and idempotent. They answer most method questions.",
  },
  {
    topic: "HTTP status codes",
    prompt: "Which HTTP status codes should an API use, and when?",
    summary:
      "Status codes communicate the outcome class: 2xx success, 3xx redirect, 4xx client error, 5xx server error, with specific codes for common situations.",
    analogy:
      "Traffic lights with detail: green, amber, red, plus signs explaining exactly why you were stopped.",
    explanation: [
      "Use 200 for a read, 201 with Location for creation, 204 for no content, 400 for malformed input, 401 for unauthenticated, 403 for forbidden, 404 for missing, 409 for conflict, 422 for semantic errors, 429 for rate limits.",
      "Reserve 5xx for genuine server faults. Returning 200 with an error body breaks clients, monitoring and caching.",
    ],
    example: ex(
      "Common mappings",
      `200 OK            successful GET or PATCH
201 Created        POST created a resource (send Location)
204 No Content     DELETE succeeded, nothing to return
400 Bad Request    malformed JSON or invalid query
401 Unauthorized   missing or invalid credentials
403 Forbidden      authenticated but not allowed
404 Not Found      resource does not exist
409 Conflict       duplicate or version conflict
422 Unprocessable  valid syntax, failed business rules
429 Too Many       rate limited (send Retry-After)
500 Internal       unexpected server failure`,
      "The class tells the client what to do next",
      "javascript"
    ),
    scenarios: [
      sc(
        "Client retries",
        "A client decides whether to retry.",
        "4xx should not be retried blindly; 429 and 5xx may be."
      ),
      sc(
        "Monitoring",
        "Alert on error rate.",
        "5xx is the server's fault; 4xx is client behaviour."
      ),
      sc(
        "Security",
        "Do not reveal resource existence.",
        "Return 404 rather than 403 when hiding records."
      ),
    ],
    keyPoints: [
      "Use the correct class first",
      "201 with Location for creation",
      "Never return 200 for an error",
    ],
    tip:
      "Do not invent status codes. Choose the closest standard one and explain the body.",
  },
  {
    topic: "Pagination",
    prompt: "How do offset and cursor pagination differ, and which should you choose?",
    summary:
      "Offset pagination skips a fixed number of rows (simple but unstable and slow at depth); cursor pagination continues from a key (stable and efficient).",
    analogy:
      "Offset is 'page 57 of the book'; cursor is a bookmark that always points to where you stopped, even if pages are inserted.",
    explanation: [
      "Offset needs a deterministic sort and degrades as the offset grows, because the database still scans skipped rows. Inserts and deletes shift pages, causing duplicates or gaps.",
      "Cursor pagination encodes the last seen key and compares with a where clause. It is stable and index-friendly, but cannot jump to an arbitrary page.",
    ],
    example: ex(
      "Cursor pagination",
      `app.get("/orders", async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const cursor = req.query.cursor;   // "2026-01-01T10:00:00Z:42"

  const rows = await db.query(
    "select id, created_at from orders " +
      "where (created_at, id) < ($1, $2) " +
      "order by created_at desc, id desc limit $3",
    cursor ? decode(cursor) : [new Date(), Number.MAX_SAFE_INTEGER]
  );

  const last = rows.at(-1);
  res.json({
    data: rows,
    nextCursor: rows.length === limit ? encode([last.created_at, last.id]) : null,
  });
});`,
      "The cursor is a position, not a page number",
      "javascript"
    ),
    scenarios: [
      sc(
        "Feeds",
        "New items arrive constantly.",
        "Cursor pagination avoids duplicates and gaps."
      ),
      sc(
        "Admin tables",
        "Users jump to page 20.",
        "Offset is acceptable for small, stable datasets."
      ),
      sc(
        "Large tables",
        "Deep offset queries time out.",
        "Cursor plus an index keeps each page fast."
      ),
    ],
    keyPoints: [
      "Offset is simple but unstable at depth",
      "Cursor is stable and index-friendly",
      "Always cap the page size",
    ],
    tip:
      "Say cursor pagination is O(page size), not O(offset). That is the performance argument.",
  },
  {
    topic: "Filtering",
    prompt: "How should an API expose filtering without becoming a query language?",
    summary:
      "Filtering maps a small, documented set of query parameters to indexed predicates, validated against an allowlist, never string-concatenated into SQL.",
    analogy:
      "A menu with fixed options: you choose from listed filters, rather than writing your own recipe for the kitchen.",
    explanation: [
      "Design filters deliberately: status, date range, owner. Validate types and operators, and allow only columns that are indexed and safe to expose.",
      "Parameterise values. For complex needs, support a documented expression syntax or a separate search endpoint rather than passing arbitrary SQL fragments.",
    ],
    example: ex(
      "Allowlisted, parameterised filters",
      `const FILTERS = {
  status: { column: "status", op: "=" },
  owner: { column: "owner_id", op: "=" },
  createdAfter: { column: "created_at", op: ">=" },
};

function buildWhere(query) {
  const clauses = [];
  const values = [];

  for (const [key, value] of Object.entries(query)) {
    const filter = FILTERS[key];
    if (!filter) continue;                 // ignore unknown keys
    values.push(value);
    clauses.push(filter.column + " " + filter.op + " $" + values.length);
  }

  return {
    sql: clauses.length ? " where " + clauses.join(" and ") : "",
    values,
  };
}`,
      "Unknown filters are ignored; values are never interpolated",
      "javascript"
    ),
    scenarios: [
      sc(
        "Order lists",
        "Filter by status and date.",
        "A small allowlist covers real use cases."
      ),
      sc(
        "Search UIs",
        "Users combine several facets.",
        "Document operators and validate ranges."
      ),
      sc(
        "Security",
        "A filter is passed straight to SQL.",
        "An allowlist plus parameters blocks injection."
      ),
    ],
    keyPoints: [
      "Allowlist filterable fields",
      "Parameterise every value",
      "Document the supported operators",
    ],
    tip:
      "Say 'filters are a contract, not a query language'. That justifies the allowlist.",
  },
  {
    topic: "Sorting",
    prompt: "How do you implement safe, predictable sorting in an API?",
    summary:
      "Sorting accepts a documented field and direction, maps them to an allowlisted column, and always appends a tiebreaker for deterministic order.",
    analogy:
      "A spreadsheet sort: you can sort by one column, but rows with equal values need a stable second key to stay put.",
    explanation: [
      "Never interpolate the sort field directly. Validate against a map of public names to real columns, and accept only asc or desc for direction.",
      "Deterministic order matters for pagination. Add id as a final tiebreaker so equal timestamps do not reorder between requests.",
    ],
    example: ex(
      "Allowlisted sort with a tiebreaker",
      `const SORTABLE = {
  created: "created_at",
  updated: "updated_at",
  total: "total_cents",
};

app.get("/orders", async (req, res) => {
  const field = SORTABLE[req.query.sort] ?? "created_at";
  const dir = req.query.dir === "asc" ? "asc" : "desc";

  // field and dir are from a fixed set, not user text.
  const rows = await db.query(
    "select * from orders order by " + field + " " + dir + ", id " + dir +
      " limit $1",
    [20]
  );

  res.json(rows);
});`,
      "Only mapped columns and directions reach the SQL",
      "javascript"
    ),
    scenarios: [
      sc(
        "Paginated lists",
        "Rows shift between pages.",
        "A unique tiebreaker makes order stable."
      ),
      sc(
        "User-facing tables",
        "Users click column headers.",
        "Map labels to columns rather than exposing schema names."
      ),
      sc(
        "Performance",
        "Sorting is slow.",
        "Index the sort columns, especially the tiebreaker."
      ),
    ],
    keyPoints: [
      "Allowlist sortable fields",
      "Validate direction",
      "Always add a unique tiebreaker",
    ],
    tip:
      "Mention deterministic order with pagination. Without a tiebreaker, pages can duplicate rows.",
  },
  {
    topic: "API versioning",
    prompt: "How should you version an API, and when do you need a new version?",
    summary:
      "Version only for breaking changes, choose one scheme (URL path, header or media type), keep old versions for a defined window, and evolve compatibly when possible.",
    analogy:
      "Publishing editions of a book: readers can keep using their edition, while the new one changes the chapters that must change.",
    explanation: [
      "Adding optional fields is backward compatible; removing fields, changing types or semantics, or tightening validation is breaking. Prefer additive change and deprecation.",
      "URL versioning is explicit and cache-friendly; header versioning keeps URLs clean but is harder to test and document. Whatever you choose, document it and monitor usage.",
    ],
    example: ex(
      "URL versioning with a deprecation signal",
      `app.use("/v1", v1Router);
app.use("/v2", v2Router);

// v2 changes the sort response shape:
// v1: { items: [...] }
// v2: { data: [...], page: { nextCursor } }

// Announce deprecation early:
res.setHeader("Deprecation", "true");
res.setHeader("Sunset", "Wed, 31 Dec 2026 23:59:59 GMT");
res.setHeader("Link", "</v2/orders>; rel=\\"successor-version\\"");`,
      "Old clients keep working while new ones opt in",
      "javascript"
    ),
    scenarios: [
      sc(
        "Public APIs",
        "Thousands of unknown clients.",
        "Versioning plus a deprecation window protects integrations."
      ),
      sc(
        "Mobile apps",
        "Old app versions stay installed.",
        "Server must support older clients for months."
      ),
      sc(
        "Internal APIs",
        "All consumers are known.",
        "Coordinate a breaking change instead of maintaining versions."
      ),
    ],
    keyPoints: [
      "Version only for breaking changes",
      "Additive change is not breaking",
      "Deprecate with headers and a timeline",
    ],
    tip:
      "Say 'version the contract, not the code'. The implementation can change freely behind a stable shape.",
  },
  {
    topic: "File uploads",
    prompt: "How do you handle file uploads safely and at scale?",
    summary:
      "Accept multipart uploads with size and type limits, stream to storage rather than memory, validate content, and never trust the client's filename or MIME type.",
    analogy:
      "A mailroom: check the parcel size, inspect the contents, assign your own tracking number, then store it in the warehouse.",
    explanation: [
      "Multipart parsers such as multer or busboy decode parts. Configure a maximum size, an allowlist of types and a destination; stream large files to object storage.",
      "Generate your own keys, strip path components, and scan or re-encode untrusted media. Serve uploads from a separate domain to limit XSS risk.",
    ],
    example: ex(
      "Stream an upload with limits",
      `import multer from "multer";

const upload = multer({
  storage: multer.diskStorage({
    destination: "/tmp/uploads",
    filename: (req, file, cb) => cb(null, crypto.randomUUID()),
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const ok = ["image/png", "image/jpeg"].includes(file.mimetype);
    cb(ok ? null : new Error("unsupported type"), ok);
  },
});

app.post("/avatar", upload.single("file"), (req, res) => {
  res.status(201).json({ id: req.file.filename });
});`,
      "Generated names and enforced limits prevent common abuse",
      "javascript"
    ),
    scenarios: [
      sc(
        "Avatars",
        "Users upload images.",
        "Re-encode to strip metadata and dangerous payloads."
      ),
      sc(
        "Large media",
        "Videos are gigabytes.",
        "Stream directly to object storage with presigned URLs."
      ),
      sc(
        "Security",
        "A file is served back to browsers.",
        "Serve from a separate origin with content-type protection."
      ),
    ],
    keyPoints: [
      "Cap size and count",
      "Generate names, never trust the client",
      "Stream large files to storage",
    ],
    tip:
      "Mention re-encoding images. It removes embedded scripts and normalises formats.",
  },
  {
    topic: "Rate limiting",
    prompt: "How does rate limiting protect a service, and what algorithm should you use?",
    summary:
      "Rate limiting caps requests per client over a window using counters or tokens, protecting availability and fairness; distributed limits need shared state.",
    analogy:
      "A theme park ride with a limited number of boarding passes per hour: the queue stays manageable and everyone gets a turn.",
    explanation: [
      "Fixed windows are simple but allow bursts at boundaries. Sliding windows and token buckets smooth traffic; leaky buckets enforce a steady rate.",
      "Store counters in Redis for multiple instances, key by user or IP, and return 429 with Retry-After. Rate limit login and expensive endpoints more strictly.",
    ],
    example: ex(
      "Token bucket in Redis",
      `async function allow(key, capacity, refillPerSec) {
  const now = Date.now() / 1000;
  const script = [
    "local tokens = tonumber(redis.call('get', KEYS[1]) or ARGV[1])",
    "local last = tonumber(redis.call('get', KEYS[1] .. ':t') or ARGV[2])",
    "local delta = math.max(0, tonumber(ARGV[2]) - last)",
    "tokens = math.min(tonumber(ARGV[1]), tokens + delta * tonumber(ARGV[3]))",
    "local ok = tokens >= 1",
    "if ok then tokens = tokens - 1 end",
    "redis.call('set', KEYS[1], tokens, 'EX', 3600)",
    "redis.call('set', KEYS[1] .. ':t', ARGV[2], 'EX', 3600)",
    "return ok and 1 or 0",
  ].join("\\n");

  return (await redis.eval(script, 1, key, capacity, now, refillPerSec)) === 1;
}`,
      "One atomic script keeps the bucket consistent across instances",
      "javascript"
    ),
    scenarios: [
      sc(
        "Login",
        "Credential stuffing attacks.",
        "Limit by IP and account, with exponential backoff."
      ),
      sc(
        "Public API",
        "One client monopolises capacity.",
        "Per-key quotas keep the service fair."
      ),
      sc(
        "Expensive endpoints",
        "Reports are costly.",
        "Tighter limits on heavy routes protect the database."
      ),
    ],
    keyPoints: [
      "Protect availability and fairness",
      "Token bucket allows controlled bursts",
      "Use shared state for multiple instances",
    ],
    tip:
      "Return 429 with Retry-After. Clients and gateways use it to back off correctly.",
  },
  {
    topic: "CORS",
    prompt: "What is CORS, and how do you configure it correctly?",
    summary:
      "CORS is a browser-enforced policy: the server declares which origins may read responses, via simple-response headers and preflight OPTIONS requests.",
    analogy:
      "A guest list at a club: the bouncer (browser) only lets in people the venue (server) has approved.",
    explanation: [
      "Browsers block cross-origin reads unless the response includes matching Access-Control-Allow-Origin. Non-simple requests trigger a preflight that must allow the method and headers.",
      "CORS is not authentication. Do not reflect arbitrary origins with credentials; allowlist known origins, and keep cookies SameSite with CSRF protection.",
    ],
    example: ex(
      "Allowlist origins",
      `import cors from "cors";

const allowed = new Set([
  "https://app.example.com",
  "https://staging.example.com",
]);

app.use(cors({
  origin(origin, cb) {
    if (!origin || allowed.has(origin)) return cb(null, true);
    cb(new Error("origin not allowed"));
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["content-type", "authorization"],
  maxAge: 600,
}));`,
      "Only known origins receive permission headers",
      "javascript"
    ),
    scenarios: [
      sc(
        "SPA and API on different hosts",
        "Browser calls api.example.com.",
        "Explicit origin allowlist enables the call."
      ),
      sc(
        "Cookies",
        "Cross-site auth uses cookies.",
        "credentials plus exact origin and SameSite are required."
      ),
      sc(
        "Local development",
        "Vite runs on another port.",
        "Allow localhost origins only outside production."
      ),
    ],
    keyPoints: [
      "CORS is enforced by the browser",
      "Preflight checks method and headers",
      "Never reflect arbitrary origins with credentials",
    ],
    tip:
      "Say 'CORS is not security'. It protects users from other sites, not your API from scripts.",
  },
  {
    topic: "API documentation",
    prompt: "What makes API documentation useful, and how do you keep it accurate?",
    summary:
      "Good API docs explain authentication, endpoints, parameters, responses, errors and examples, and are generated from or tested against the real contract.",
    analogy:
      "A map that is updated with the roads: it is only useful if it matches the territory you will actually drive.",
    explanation: [
      "Organise by task, not by internal module. Show a complete request and response, including error cases, and state rate limits and versioning.",
      "Treat docs as code: keep the spec in the repository, review changes, and fail CI when the implementation and spec disagree.",
    ],
    example: ex(
      "A documented endpoint",
      `## Create an order

POST /v1/orders
Authorization: Bearer <token>

Body:
{ "items": [{ "sku": "ABC", "qty": 2 }] }

201 Created
{ "id": "ord_123", "total": 4200, "status": "pending" }

400 Bad Request
{ "error": "invalid request", "issues": [{ "path": "items", "message": "required" }] }

Errors: 400 invalid body, 401 missing token, 409 out of stock`,
      "Request, success, failure, and auth in one place",
      "markdown"
    ),
    scenarios: [
      sc(
        "Partner integration",
        "External teams build against the API.",
        "Complete examples cut integration time and support tickets."
      ),
      sc(
        "Onboarding",
        "New consumers need the basics.",
        "A quickstart with a working curl request is the first page."
      ),
      sc(
        "Drift",
        "Docs describe an old response.",
        "Generate from the spec and validate it in CI."
      ),
    ],
    keyPoints: [
      "Document auth, inputs, outputs and errors",
      "Show real examples",
      "Keep docs in the repo and review them",
    ],
    tip:
      "Document the error cases. They are where integrators actually get stuck.",
  },
  {
    topic: "OpenAPI / Swagger",
    prompt: "What is OpenAPI, and how does it change API development?",
    summary:
      "OpenAPI is a machine-readable specification of an HTTP API; tools generate docs, clients, server stubs and contract tests from the same source.",
    analogy:
      "A building blueprint that both the builders and the inspectors read, so the finished building matches the plan.",
    explanation: [
      "The spec describes paths, operations, schemas, security and examples. Swagger UI renders it as interactive documentation.",
      "Use it as the contract: generate types or clients, validate responses in tests, and diff changes in review to catch breaking changes before release.",
    ],
    example: ex(
      "A minimal OpenAPI operation",
      `openapi: 3.1.0
info:
  title: Orders API
  version: "1.0.0"
paths:
  /orders/{id}:
    get:
      summary: Read an order
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string }
      responses:
        "200":
          description: The order
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Order"
        "404":
          description: Not found
components:
  schemas:
    Order:
      type: object
      required: [id, total, status]
      properties:
        id: { type: string }
        total: { type: integer }
        status: { type: string, enum: [pending, paid, shipped] }`,
      "One schema drives docs, clients and validation",
      "yaml"
    ),
    scenarios: [
      sc(
        "Client generation",
        "Web and mobile consume the API.",
        "Generate typed clients so both stay in sync."
      ),
      sc(
        "Contract testing",
        "The server drifts from the docs.",
        "Validate real responses against the schema in CI."
      ),
      sc(
        "Review",
        "A change removes a field.",
        "A spec diff makes the breaking change visible."
      ),
    ],
    keyPoints: [
      "Machine-readable contract",
      "Drives docs, clients and tests",
      "Diff the spec to catch breaking changes",
    ],
    tip:
      "Say 'spec-first or spec-from-code, but one source of truth'. Two sources always drift.",
  },
  {
    topic: "WebSockets",
    prompt: "When should you use WebSockets instead of HTTP?",
    summary:
      "WebSockets provide a persistent, bidirectional connection after an HTTP upgrade, ideal for low-latency interactive traffic where both sides push messages.",
    analogy:
      "A phone call kept open, versus sending letters back and forth: both sides can speak at any moment.",
    explanation: [
      "The handshake upgrades HTTP to a framed protocol. Messages are lightweight because there are no repeated headers, but you must design heartbeat, reconnect and auth yourself.",
      "State scales poorly: connections are pinned to a process. Use a shared pub/sub layer such as Redis to fan out across instances, and plan for sticky routing or a dedicated gateway.",
    ],
    example: ex(
      "A minimal WebSocket server",
      `import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 8080 });

wss.on("connection", (socket, req) => {
  socket.isAlive = true;
  socket.on("pong", () => { socket.isAlive = true; });

  socket.on("message", (raw) => {
    const message = JSON.parse(raw);
    if (message.type === "ping") socket.send(JSON.stringify({ type: "pong" }));
  });
});

setInterval(() => {
  for (const socket of wss.clients) {
    if (!socket.isAlive) { socket.terminate(); continue; }
    socket.isAlive = false;
    socket.ping();
  }
}, 30000);`,
      "Heartbeats detect dead connections that TCP has not closed",
      "javascript"
    ),
    scenarios: [
      sc(
        "Chat",
        "Messages arrive instantly both ways.",
        "Persistent connections avoid polling overhead."
      ),
      sc(
        "Collaborative editing",
        "Many small updates per second.",
        "Bidirectional low-latency transport suits the workload."
      ),
      sc(
        "Scaling",
        "Connections outgrow one process.",
        "Fan out through a shared broker and route by connection id."
      ),
    ],
    keyPoints: [
      "Persistent bidirectional channel",
      "You own reconnection, heartbeat and auth",
      "Fan out across instances with pub/sub",
    ],
    tip:
      "Mention that WebSockets need their own auth and heartbeat. HTTP middleware does not automatically apply.",
  },
  {
    topic: "Server-Sent Events",
    prompt: "When is Server-Sent Events a better fit than WebSockets?",
    summary:
      "SSE is a one-way server-to-client stream over plain HTTP, with automatic reconnection and event ids, ideal for live feeds and notifications.",
    analogy:
      "A radio broadcast: the station transmits continuously and listeners tune in; they do not talk back.",
    explanation: [
      "The response stays open with Content-Type text/event-stream and lines of data, event and id. Browsers reconnect automatically and send Last-Event-ID.",
      "Because it is HTTP, proxies, auth and compression work normally, and there is no custom protocol server. Use it when only the server pushes; use WebSockets when the client also pushes frequently.",
    ],
    example: ex(
      "An SSE endpoint",
      `app.get("/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let id = 0;
  const timer = setInterval(() => {
    id += 1;
    res.write("id: " + id + "\\n");
    res.write("event: tick\\n");
    res.write("data: " + JSON.stringify({ at: Date.now() }) + "\\n\\n");
  }, 1000);

  req.on("close", () => clearInterval(timer));
});`,
      "Plain HTTP that stays open and reconnects by itself",
      "javascript"
    ),
    scenarios: [
      sc(
        "Live dashboards",
        "Metrics stream to the browser.",
        "One-way updates fit SSE with less infrastructure."
      ),
      sc(
        "Notifications",
        "Users receive alerts.",
        "Automatic reconnect and Last-Event-ID make delivery resilient."
      ),
      sc(
        "Behind proxies",
        "Corporate networks block upgrades.",
        "SSE is ordinary HTTP and passes more easily."
      ),
    ],
    keyPoints: [
      "One-way server push over HTTP",
      "Automatic reconnection and event ids",
      "Simpler than WebSockets when the client does not push",
    ],
    tip:
      "Contrast direction: SSE is server to client, WebSockets are both ways. That decides the choice.",
  },
];

export default lessons;
