import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Monolithic architecture",
    prompt: "What is a monolith, and why is it often the right starting point?",
    summary:
      "A monolith is one deployable application containing all features, sharing a process and usually a database; it is simple to build, test and operate early on.",
    analogy:
      "A single well-organised office where every department shares one building, one reception and one address.",
    explanation: [
      "One codebase, one build, one deploy, one database. Local function calls replace network calls, so refactoring across features is easy and latency is low.",
      "The failure mode is a big ball of mud: tight coupling and no internal boundaries. A monolith can stay healthy if it is modular, and it can be split later if needed.",
    ],
    example: ex(
      "One deployable, many modules",
      `src/
  modules/
    orders/       orders.controller.js, orders.service.js, orders.repo.js
    payments/     payments.controller.js, payments.service.js, payments.repo.js
    users/        users.controller.js, users.service.js, users.repo.js
  app.js          wires modules into one server
  db.js           shared connection pool

// Deploy once; modules call each other in-process.`,
      "Module boundaries are logical, not network boundaries",
      "text"
    ),
    scenarios: [
      sc(
        "Early startup",
        "The product is still finding fit.",
        "A monolith ships faster and avoids distributed complexity."
      ),
      sc(
        "Small teams",
        "Few engineers own the whole system.",
        "One deployment is easier to reason about and operate."
      ),
      sc(
        "Unclear boundaries",
        "The domain is not understood yet.",
        "Get boundaries wrong in-process, not across a network."
      ),
    ],
    keyPoints: [
      "Single deployable and process",
      "Simple operations and refactoring",
      "Risk is coupling, not the monolith itself",
    ],
    tip:
      "Say 'start with a modular monolith'. It is the pragmatic answer most senior engineers give.",
  },
  {
    topic: "Modular monolith",
    prompt: "What is a modular monolith, and how does it prevent a big ball of mud?",
    summary:
      "A modular monolith is one deployable split into modules with explicit boundaries, separate data ownership and enforced dependencies, so it can later be extracted.",
    analogy:
      "An office building with separate locked departments and clear corridors: one address, but each team owns its space and rules.",
    explanation: [
      "Each module exposes a small public API and hides its internals. Modules may not reach into another's tables or private files; dependencies point in allowed directions.",
      "Enforce boundaries with lint rules, package structure and code review. This keeps the option of extraction without paying the network cost prematurely.",
    ],
    example: ex(
      "Explicit module ports",
      `// modules/orders/public.js
export { placeOrder, getOrder } from "./orders.service.js";

// modules/orders/orders.service.js
import { charge } from "../payments/public.js";   // only public API
import { orderRepo } from "./orders.repo.js";     // private to module

// Forbidden: importing payments internals
// import { stripeClient } from "../payments/stripe.repo.js";

// Enforce with a lint rule such as eslint-plugin-boundaries.`,
      "Cross-module access goes through public entry points",
      "javascript"
    ),
    scenarios: [
      sc(
        "Growing monolith",
        "One package becomes unmanageable.",
        "Split into modules before splitting into services."
      ),
      sc(
        "Future extraction",
        "One module may become a service.",
        "A clean public API makes extraction mostly mechanical."
      ),
      sc(
        "Team ownership",
        "Several teams share a codebase.",
        "Module ownership reduces accidental coupling."
      ),
    ],
    keyPoints: [
      "One deployable, strong internal boundaries",
      "Public API per module",
      "Enforce dependencies automatically",
    ],
    tip:
      "Call it 'microservices-ready without the network tax'. That is the value proposition.",
  },
  {
    topic: "Microservices",
    prompt: "What defines a microservice, and what do you pay for the independence?",
    summary:
      "Microservices are independently deployable services organised around business capabilities, communicating over a network, each owning its data.",
    analogy:
      "A food court of specialist stalls: each runs independently and can change its menu, but coordination and shared utilities become harder.",
    explanation: [
      "Independence enables per-service scaling, technology choice and team autonomy. The price is distributed systems: network failures, eventual consistency, observability and operational overhead.",
      "Boundaries should follow business capabilities, not technical layers. Start with a monolith unless organisational scale or scaling needs justify the complexity.",
    ],
    example: ex(
      "A service owns its data",
      `orders-service/
  api/            exposes /orders
  domain/         order rules
  db/             orders database (owned)
  events/         publishes order.created

payments-service/
  api/            exposes /payments
  domain/         payment rules
  db/             payments database (owned)
  events/         consumes order.created

// No service queries another's database directly.`,
      "Each service is a bounded context with private storage",
      "text"
    ),
    scenarios: [
      sc(
        "Independent scaling",
        "Search traffic dwarfs checkout.",
        "Scale only the search service."
      ),
      sc(
        "Team autonomy",
        "Many teams block on one release.",
        "Independent deploys reduce coordination."
      ),
      sc(
        "Distributed complexity",
        "A simple feature spans three services.",
        "Trace, retry and compensate across network calls."
      ),
    ],
    keyPoints: [
      "Independent deploy and data ownership",
      "Network calls replace in-process calls",
      "Pay for consistency and operations",
    ],
    tip:
      "Say 'microservices are an organisational scaling tool'. If the org does not need it, the cost is not worth it.",
    diagram: flow("Service boundaries", [
      ["Capability", "Organise around business domains."],
      ["Service", "One deployable per capability."],
      ["Data", "Each service owns its store."],
      ["Contract", "APIs and events cross boundaries."],
      ["Operations", "Tracing, retries, deployment per service."],
    ]),
  },
  {
    topic: "Service-oriented architecture",
    prompt: "How does SOA differ from microservices?",
    summary:
      "SOA is a broader style of coarse-grained, reusable services often coordinated by an enterprise service bus; microservices favour small, independently deployed services with smart endpoints.",
    analogy:
      "SOA is a central railway network with a large switchyard; microservices are many direct point-to-point routes.",
    explanation: [
      "SOA emerged for enterprise integration, emphasising reuse, contracts and a bus for routing, transformation and orchestration. Services tend to be larger and shared.",
      "Microservices push logic into endpoints and avoid a central bus. SOA is not obsolete; it fits large heterogeneous enterprises, while microservices fit product teams.",
    ],
    example: ex(
      "Bus versus direct contracts",
      `// SOA: a central bus mediates and transforms
client -> ESB -> billing service
             -> -> transforms XML to JSON
             -> -> routes by policy

// Microservices: direct, explicit contracts
client -> orders service -> events -> billing consumer
// No central transformation layer; each service owns its contract.`,
      "The difference is where integration logic lives",
      "text"
    ),
    scenarios: [
      sc(
        "Enterprise integration",
        "Dozens of legacy systems must interoperate.",
        "A bus centralises routing and transformation."
      ),
      sc(
        "Reuse mandate",
        "Shared services must serve many consumers.",
        "Coarse contracts reduce duplication but increase coupling."
      ),
      sc(
        "Modernisation",
        "A bus becomes a bottleneck.",
        "Move integration logic into services incrementally."
      ),
    ],
    keyPoints: [
      "Coarse-grained, reusable services",
      "Often mediated by an enterprise bus",
      "Microservices are finer and bus-free",
    ],
    tip:
      "Do not say SOA is just old microservices. The bus and reuse emphasis are the real distinction.",
  },
  {
    topic: "Layered architecture",
    prompt: "What is layered architecture, and what is the dependency rule?",
    summary:
      "Layered architecture organises code into presentation, application, domain and infrastructure layers, with dependencies pointing inward toward the domain.",
    analogy:
      "An onion: the core is the business, and each outer ring handles a more technical concern without the core knowing about it.",
    explanation: [
      "Each layer has a responsibility and may call only the layer beneath it. The domain contains rules and knows nothing about HTTP or SQL.",
      "The common mistake is a leaky layer: SQL in controllers or HTTP objects in the domain. Enforce the direction so the core stays testable and portable.",
    ],
    example: ex(
      "Four layers, inward dependencies",
      `src/
  presentation/   HTTP controllers, request/response mapping
  application/    use cases, orchestration, transactions
  domain/         entities, value objects, business rules
  infrastructure/ database, queues, external clients

// presentation -> application -> domain
// infrastructure implements interfaces defined by the inner layers
// domain imports none of the above`,
      "Each layer only knows the layer inside it",
      "text"
    ),
    scenarios: [
      sc(
        "Business apps",
        "Rules must survive a UI change.",
        "Keep the domain free of transport concerns."
      ),
      sc(
        "Testing",
        "Rules need fast tests.",
        "A pure domain layer needs no server or database."
      ),
      sc(
        "Leaky layers",
        "SQL appears in controllers.",
        "Move persistence behind a repository in infrastructure."
      ),
    ],
    keyPoints: [
      "Separate concerns by layer",
      "Dependencies point inward",
      "Domain has no framework imports",
    ],
    tip:
      "Say 'the domain does not import the framework'. That single rule prevents most layer erosion.",
  },
  {
    topic: "MVC",
    prompt: "What is MVC, and where does it fit in a backend?",
    summary:
      "MVC splits an application into Model (data and rules), View (presentation) and Controller (input handling), keeping each concern separate.",
    analogy:
      "A restaurant: the kitchen prepares food (model), the plate presents it (view), and the waiter takes orders (controller).",
    explanation: [
      "In server-rendered apps the view is a template. In APIs the view is serialisation, and the controller maps HTTP to application calls; the model holds domain and persistence.",
      "MVC is a presentation pattern, not a whole architecture. On large systems it usually sits inside a layered or clean architecture rather than replacing it.",
    ],
    example: ex(
      "Controller, model, view",
      `// controller
export async function showOrder(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: "not found" });
  res.render("order", { order });   // or res.json(toDto(order))
}

// model
export class Order {
  static async findById(id) { /* query + map */ }
  total() { return this.lines.reduce((s, l) => s + l.price * l.qty, 0); }
}

// view: order.ejs renders order.total()`,
      "Each part has one reason to change",
      "javascript"
    ),
    scenarios: [
      sc(
        "Server-rendered pages",
        "HTML is generated per request.",
        "Views stay separate from data logic."
      ),
      sc(
        "JSON APIs",
        "Clients need consistent shapes.",
        "Serialisation acts as the view."
      ),
      sc(
        "Fat controllers",
        "Controllers grow business logic.",
        "Move rules into models or services."
      ),
    ],
    keyPoints: [
      "Model: data and rules",
      "View: presentation",
      "Controller: input and coordination",
    ],
    tip:
      "Say MVC is a presentation pattern. It organises the web layer, not the entire system.",
  },
  {
    topic: "Clean architecture",
    prompt: "What is Clean Architecture trying to protect?",
    summary:
      "Clean Architecture puts business rules at the centre and makes frameworks, databases and UI replaceable details at the edge, with dependencies pointing inward.",
    analogy:
      "A castle with a protected core and removable outer walls: you can replace a gate without rebuilding the keep.",
    explanation: [
      "Entities hold enterprise rules; use cases hold application rules; interface adapters translate; frameworks and drivers sit outside. Inner layers define interfaces that outer layers implement.",
      "The goal is testability and independence from volatile details. The cost is more indirection, so apply it to complex domains, not CRUD screens.",
    ],
    example: ex(
      "Use case depends on a port",
      `// domain/ports.js
export class OrderRepository {
  async save(order) { throw new Error("implement"); }
}

// application/place-order.js
export class PlaceOrder {
  constructor(repo, clock) { this.repo = repo; this.clock = clock; }

  async execute(input) {
    const order = Order.create(input, this.clock());
    await this.repo.save(order);
    return order.id;
  }
}

// infrastructure/postgres-order-repo.js implements OrderRepository
// The use case imports no database or HTTP module.`,
      "The core defines the contract; infrastructure fulfils it",
      "javascript"
    ),
    scenarios: [
      sc(
        "Complex domain",
        "Rules are the product.",
        "Isolate them from frameworks and storage."
      ),
      sc(
        "Long-lived systems",
        "The UI and database will change.",
        "Keep the core portable across details."
      ),
      sc(
        "Simple CRUD",
        "The app only reads and writes rows.",
        "Clean architecture adds cost with little benefit."
      ),
    ],
    keyPoints: [
      "Rules at the centre, details at the edge",
      "Dependencies point inward",
      "Interfaces owned by inner layers",
    ],
    tip:
      "Mention the trade-off. Senior answers say when not to use an architecture.",
    diagram: flow("Clean architecture", [
      ["Entities", "Enterprise business rules."],
      ["Use cases", "Application-specific operations."],
      ["Adapters", "Translate between layers."],
      ["Frameworks", "HTTP, database, UI details."],
      ["Direction", "Dependencies always point inward."],
    ]),
  },
  {
    topic: "Hexagonal architecture",
    prompt: "What is hexagonal architecture, and how does it differ from layered architecture?",
    summary:
      "Hexagonal architecture, or ports and adapters, puts the domain at the centre with ports defining inputs and outputs and adapters connecting them to the outside world.",
    analogy:
      "A device with standard sockets: any plug that matches the port works, and the device does not care who made it.",
    explanation: [
      "Driving adapters (HTTP, CLI, queue consumers) call into the domain through input ports. Driven adapters (database, email, payment) implement output ports the domain defines.",
      "The shape is symmetric: the domain has no idea whether a request came from HTTP or a test. This makes swapping transports and fakes straightforward.",
    ],
    example: ex(
      "Ports on both sides",
      `// domain port (output)
export class PaymentGateway {
  async charge(amount, token) { throw new Error("implement"); }
}

// domain service uses the port
export class Checkout {
  constructor(payments) { this.payments = payments; }

  async pay(cart, token) {
    return this.payments.charge(cart.total, token);
  }
}

// adapters: stripe-gateway.js, fake-gateway.js
// driving adapter: http-checkout-controller.js calls Checkout`,
      "The domain defines its needs; adapters satisfy them",
      "javascript"
    ),
    scenarios: [
      sc(
        "Multiple transports",
        "The same logic serves HTTP and a queue.",
        "Both are driving adapters over one domain."
      ),
      sc(
        "Testing",
        "Tests need no real payment provider.",
        "A fake adapter implements the same port."
      ),
      sc(
        "Vendor replacement",
        "The payment provider may change.",
        "Only the adapter is rewritten."
      ),
    ],
    keyPoints: [
      "Domain at the centre",
      "Ports define contracts, adapters implement",
      "Symmetric input and output",
    ],
    tip:
      "Say 'ports and adapters' and name one driving and one driven adapter. That proves understanding.",
  },
  {
    topic: "Repository pattern",
    prompt: "What does a repository hide, and what should it not become?",
    summary:
      "A repository presents collection-like access to aggregates, translating domain operations into storage queries while hiding the database and ORM.",
    analogy:
      "A librarian who finds, stores and retrieves books for you, so you never need to know the shelving system.",
    explanation: [
      "The domain calls findById, save or findActive; the repository builds parameterised queries and maps rows to domain objects.",
      "Do not leak query builders or SQL through the interface, and do not turn it into a generic DAO for every table. One repository per aggregate is the useful boundary.",
    ],
    example: ex(
      "A domain-facing repository",
      `export class OrderRepository {
  constructor(db) { this.db = db; }

  async findById(id) {
    const row = await this.db.one(
      "select * from orders where id = $1", [id]
    );
    return row ? Order.fromRow(row) : null;
  }

  async save(order) {
    await this.db.query(
      "insert into orders (id, status, total) values ($1, $2, $3) " +
        "on conflict (id) do update set status = excluded.status",
      [order.id, order.status, order.total]
    );
    return order;
  }
}`,
      "The domain sees an order collection, not SQL",
      "javascript"
    ),
    scenarios: [
      sc(
        "Domain isolation",
        "Rules must not import the ORM.",
        "The repository keeps persistence at the edge."
      ),
      sc(
        "Testing",
        "Domain tests need fast storage.",
        "An in-memory repository implements the same interface."
      ),
      sc(
        "Reporting",
        "Complex queries do not fit the repository.",
        "Use a separate read model instead of bloating it."
      ),
    ],
    keyPoints: [
      "Collection-like access to aggregates",
      "Hides SQL and mapping",
      "One repository per aggregate",
    ],
    tip:
      "Warn against a repository that returns query builders. It defeats the abstraction.",
  },
  {
    topic: "Dependency injection",
    prompt: "How does dependency injection support backend architecture?",
    summary:
      "Dependency injection supplies a component's collaborators from outside, usually through the constructor, so policy depends on interfaces and wiring happens at the composition root.",
    analogy:
      "A machine assembled from standard modules: each module is plugged in at build time, and any compatible module can replace it.",
    explanation: [
      "The domain declares ports; infrastructure implements them; a composition root chooses and connects the implementations at startup. Tests inject fakes.",
      "A container can automate wiring, but it is optional. Prefer explicit construction for small apps; a container earns its place when the graph is large.",
    ],
    example: ex(
      "Explicit wiring at the edge",
      `// application
export class CreateOrder {
  constructor({ orders, payments, clock }) {
    this.orders = orders;
    this.payments = payments;
    this.clock = clock;
  }

  async execute(input) {
    await this.payments.charge(input.total, input.token);
    const order = { ...input, at: this.clock(), status: "paid" };
    return this.orders.save(order);
  }
}

// composition root
const createOrder = new CreateOrder({
  orders: new PostgresOrderRepo(pool),
  payments: new StripeGateway(key),
  clock: () => new Date(),
});`,
      "The use case declares needs; startup chooses implementations",
      "javascript"
    ),
    scenarios: [
      sc(
        "Testing",
        "Use cases need deterministic collaborators.",
        "Inject fakes for clock, payment and storage."
      ),
      sc(
        "Environments",
        "Dev and production differ.",
        "Swap adapters in the composition root."
      ),
      sc(
        "Refactoring",
        "A dependency changes.",
        "Only the wiring site changes."
      ),
    ],
    keyPoints: [
      "Dependencies come from outside",
      "Wire at the composition root",
      "Containers are optional",
    ],
    tip:
      "Say DI is inversion of control for dependencies, not a framework requirement.",
  },
  {
    topic: "Event-driven architecture",
    prompt: "What is event-driven architecture, and what does it trade away?",
    summary:
      "Event-driven architecture lets producers publish facts and consumers react asynchronously, decoupling components at the cost of eventual consistency and harder debugging.",
    analogy:
      "A newspaper: the publisher prints once, and subscribers read whenever they like without the publisher knowing them.",
    explanation: [
      "Events describe something that happened (order.created). A broker such as Kafka, RabbitMQ or SNS delivers them; consumers may be added without changing the producer.",
      "You trade immediate consistency and simple request traces for scalability and flexibility. Events need schemas, idempotent consumers, ordering decisions and dead-letter handling.",
    ],
    example: ex(
      "Publish, then react",
      `// producer
await events.publish("order.created", {
  id: order.id,
  total: order.total,
  at: new Date().toISOString(),
});

// consumers (independent, asynchronous)
events.subscribe("order.created", async (event) => {
  await email.sendConfirmation(event.id);
});

events.subscribe("order.created", async (event) => {
  await analytics.track("purchase", { orderId: event.id });
});`,
      "The producer does not know or wait for its consumers",
      "javascript"
    ),
    scenarios: [
      sc(
        "Order workflows",
        "Many side effects follow a purchase.",
        "Consumers subscribe without changing checkout."
      ),
      sc(
        "Spikes",
        "Traffic bursts exceed downstream capacity.",
        "A queue buffers work and smooths load."
      ),
      sc(
        "Debugging",
        "An event was processed twice.",
        "Trace by event id and make consumers idempotent."
      ),
    ],
    keyPoints: [
      "Events are facts, not commands",
      "Asynchronous and decoupled",
      "Eventual consistency and duplicates are normal",
    ],
    tip:
      "Mention idempotent consumers and dead-letter queues. They are what make event-driven systems survivable.",
    diagram: flow("Event flow", [
      ["Producer", "Publishes a fact once."],
      ["Broker", "Durably stores and routes events."],
      ["Consumer A", "Sends the confirmation email."],
      ["Consumer B", "Updates analytics."],
      ["Retry/DLQ", "Failures retry, then park for inspection."],
    ]),
  },
  {
    topic: "Domain-driven design fundamentals",
    prompt: "What are the core ideas of domain-driven design?",
    summary:
      "DDD models the business domain closely using ubiquitous language, bounded contexts, aggregates, entities, value objects and domain events, with strategic boundaries before tactical patterns.",
    analogy:
      "City planning: define districts with clear purposes and shared rules before deciding how each building is constructed.",
    explanation: [
      "A bounded context is where one model and one language apply. 'Customer' may mean different things in billing and support, so each context owns its model.",
      "An aggregate is a consistency boundary with one root; transactions stay inside it. Value objects are immutable and compared by value, such as Money or DateRange.",
    ],
    example: ex(
      "An aggregate protects invariants",
      `class Order {
  #lines = [];
  #status = "draft";

  addLine(sku, price, qty) {
    if (this.#status !== "draft") throw new Error("order locked");
    if (qty <= 0) throw new Error("qty must be positive");
    this.#lines.push({ sku, price, qty });
  }

  place() {
    if (this.#lines.length === 0) throw new Error("empty order");
    this.#status = "placed";
    return new OrderPlaced(this.id, this.total());
  }

  total() {
    return this.#lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  }
}`,
      "All invariants live inside the aggregate root",
      "javascript"
    ),
    scenarios: [
      sc(
        "Complex domains",
        "Billing, shipping and support use different terms.",
        "Bounded contexts stop one model from serving every meaning."
      ),
      sc(
        "Consistency",
        "One transaction must not span too much.",
        "Aggregates define the smallest safe transaction boundary."
      ),
      sc(
        "Cross-team language",
        "Engineers and experts miscommunicate.",
        "Ubiquitous language aligns code and conversation."
      ),
    ],
    keyPoints: [
      "Ubiquitous language per bounded context",
      "Aggregates are consistency boundaries",
      "Value objects are immutable",
    ],
    tip:
      "Say 'strategic DDD before tactical DDD'. Boundaries matter more than entities and repositories.",
  },
  {
    topic: "API gateway",
    prompt: "What does an API gateway do, and what should stay out of it?",
    summary:
      "An API gateway is the single entry point for clients, handling routing, authentication, rate limiting, TLS and response aggregation across backend services.",
    analogy:
      "A hotel front desk: guests ask one place, and the desk routes requests to the right department.",
    explanation: [
      "The gateway centralises cross-cutting edge concerns so each service does not reimplement them. It can also version APIs and translate protocols.",
      "Avoid putting business logic in the gateway. It should route and enforce policy, not become a new monolith or a bottleneck.",
    ],
    example: ex(
      "Edge policy in one place",
      `# Conceptual gateway routes
routes:
  - path: /v1/orders
    upstream: http://orders:3000
    auth: jwt
    rateLimit: 100/min
  - path: /v1/users
    upstream: http://users:3000
    auth: jwt
  - path: /v1/public/*
    upstream: http://public:3000
    auth: none
    rateLimit: 30/min`,
      "Services focus on their domain; the edge owns policy",
      "yaml"
    ),
    scenarios: [
      sc(
        "Multiple clients",
        "Web, mobile and partners call the backend.",
        "One entry point presents a stable contract."
      ),
      sc(
        "Cross-cutting policy",
        "Every service needs auth and limits.",
        "The gateway enforces them once."
      ),
      sc(
        "Gateway sprawl",
        "Business rules appear at the edge.",
        "Keep the gateway thin; move logic into services."
      ),
    ],
    keyPoints: [
      "Single entry point for clients",
      "Routing plus edge policy",
      "Do not put domain logic there",
    ],
    tip:
      "Distinguish the gateway from a load balancer: the gateway understands APIs, not just connections.",
  },
  {
    topic: "Service discovery",
    prompt: "How do services find each other in a dynamic environment?",
    summary:
      "Service discovery maintains a registry of healthy instances so callers can resolve a service name to a current address, either client-side or server-side.",
    analogy:
      "A live directory of extensions: when someone moves desks, the directory updates and calls still reach them.",
    explanation: [
      "Instances register on startup and deregister on shutdown, with health checks removing unhealthy ones. Client-side discovery queries the registry; server-side discovery hides it behind a load balancer.",
      "In Kubernetes, DNS and Services provide discovery natively. Elsewhere, Consul, etcd or Eureka fill the role. Cache results and handle stale entries gracefully.",
    ],
    example: ex(
      "Resolve a service, do not hardcode an IP",
      `// Kubernetes gives each Service a stable DNS name.
const response = await fetch("http://orders-service/orders");

// Outside Kubernetes, a registry resolves instances:
const instances = await registry.lookup("orders");
const target = loadBalance(instances);   // round-robin or least-conn
const result = await fetch("http://" + target.address + ":" + target.port);`,
      "Callers use logical names; the platform tracks addresses",
      "javascript"
    ),
    scenarios: [
      sc(
        "Autoscaling",
        "Instances come and go.",
        "Discovery removes dead addresses automatically."
      ),
      sc(
        "Blue-green deploys",
        "Two versions run at once.",
        "Routing rules target the right instance set."
      ),
      sc(
        "Local development",
        "A developer runs services on ports.",
        "A local registry or compose DNS mirrors production."
      ),
    ],
    keyPoints: [
      "Registry of healthy instances",
      "Client-side or server-side resolution",
      "Kubernetes DNS handles it natively",
    ],
    tip:
      "Mention health checks and deregistration. Discovery without health is just a stale address book.",
  },
  {
    topic: "Circuit breaker",
    prompt: "How does a circuit breaker prevent cascading failures?",
    summary:
      "A circuit breaker watches calls to a dependency and, after repeated failures, opens to fail fast for a cooldown, then half-opens to probe recovery.",
    analogy:
      "An electrical breaker trips to protect the house; after the fault clears, you reset it and test cautiously.",
    explanation: [
      "Closed passes calls and counts failures. When the threshold trips, Open rejects calls immediately, sparing the dependency and the caller's threads. Half-open allows limited probes.",
      "Pair it with timeouts and fallbacks. Without a timeout, calls hang and the breaker never gets a decision.",
    ],
    example: ex(
      "A minimal breaker",
      `class CircuitBreaker {
  constructor({ threshold = 5, cooldown = 30000 }) {
    this.threshold = threshold;
    this.cooldown = cooldown;
    this.failures = 0;
    this.openedAt = 0;
    this.state = "closed";
  }

  async call(fn) {
    if (this.state === "open") {
      if (Date.now() - this.openedAt < this.cooldown) {
        throw new Error("circuit open");
      }
      this.state = "half-open";
    }

    try {
      const result = await fn();
      this.failures = 0;
      this.state = "closed";
      return result;
    } catch (error) {
      this.failures += 1;
      if (this.failures >= this.threshold) {
        this.state = "open";
        this.openedAt = Date.now();
      }
      throw error;
    }
  }
}`,
      "After the threshold, calls fail fast instead of piling up",
      "javascript"
    ),
    scenarios: [
      sc(
        "Third-party outage",
        "A payment provider is down.",
        "Fail fast and serve a fallback instead of exhausting workers."
      ),
      sc(
        "Cascading failure",
        "One slow service backs up callers.",
        "Breakers stop the queue from growing without bound."
      ),
      sc(
        "Recovery",
        "The dependency returns.",
        "Half-open probes close the circuit gradually."
      ),
    ],
    keyPoints: [
      "Closed, open, half-open",
      "Fail fast protects the caller",
      "Always combine with timeouts",
    ],
    tip:
      "Say 'timeouts plus breakers'. A breaker without a timeout cannot detect a hanging dependency.",
    diagram: flow("Breaker states", [
      ["Closed", "Calls pass; failures are counted."],
      ["Threshold", "Too many failures in a window."],
      ["Open", "Calls fail fast for a cooldown."],
      ["Half-open", "A few probe calls are allowed."],
      ["Recovered", "Success closes the circuit."],
    ]),
  },
  {
    topic: "Retry mechanisms",
    prompt: "When is retrying safe, and how do you avoid making an outage worse?",
    summary:
      "Retry only transient failures, with exponential backoff, jitter, a cap on attempts and a deadline; never retry non-idempotent operations without an idempotency key.",
    analogy:
      "Redialling a busy phone line: wait longer each time and give up eventually, instead of hammering redial.",
    explanation: [
      "Retries help with brief network blips, timeouts and 429/503 responses. They hurt when the failure is permanent or when every client retries at once, amplifying load.",
      "Add jitter so retries spread out. Keep a total budget, and let the caller's deadline bound the whole chain of attempts.",
    ],
    example: ex(
      "Backoff with jitter",
      `async function retry(fn, { attempts = 4, base = 200, max = 5000 }) {
  let lastError;

  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (error) {
      if (!isTransient(error)) throw error;   // do not retry 400s
      lastError = error;
    }

    const ceiling = Math.min(max, base * 2 ** i);
    const delay = Math.random() * ceiling;     // full jitter
    await new Promise((r) => setTimeout(r, delay));
  }

  throw lastError;
}`,
      "Transient errors back off and spread; permanent errors fail immediately",
      "javascript"
    ),
    scenarios: [
      sc(
        "Network calls",
        "A connection resets occasionally.",
        "A bounded retry recovers without user impact."
      ),
      sc(
        "Rate limits",
        "A provider returns 429.",
        "Honour Retry-After and back off."
      ),
      sc(
        "Retry storms",
        "An outage triggers mass retries.",
        "Jitter and budgets keep the load manageable."
      ),
    ],
    keyPoints: [
      "Only retry transient failures",
      "Exponential backoff plus jitter",
      "Bound attempts and total time",
    ],
    tip:
      "Say 'retries need idempotency and a budget'. Without both they turn an incident into an outage.",
  },
  {
    topic: "Bulkheads",
    prompt: "What is the bulkhead pattern, and what failure does it contain?",
    summary:
      "Bulkheads isolate resources into separate pools so exhaustion in one area cannot starve the others, such as separate connection pools per dependency.",
    analogy:
      "Watertight compartments in a ship: a leak floods one compartment, not the whole hull.",
    explanation: [
      "Without isolation, one slow dependency consumes every worker or connection and takes down unrelated features. Bulkheads cap concurrency per dependency or tenant.",
      "Examples include separate thread or connection pools, per-tenant quotas and separate queues for critical versus bulk work. Reject early when a pool is full.",
    ],
    example: ex(
      "Per-dependency pools",
      `const pools = {
  payments: new Pool({ max: 10 }),
  search: new Pool({ max: 20 }),
  reports: new Pool({ max: 5 }),
};

async function query(name, sql, params) {
  const pool = pools[name];
  if (!pool || pool.waitingCount >= pool.options.max) {
    throw new Error("pool saturated: " + name);
  }
  return pool.query(sql, params);
}

// Reports cannot exhaust the payment pool.`,
      "One saturated dependency cannot consume every connection",
      "javascript"
    ),
    scenarios: [
      sc(
        "Slow dependency",
        "Search is timing out.",
        "A dedicated pool keeps checkout healthy."
      ),
      sc(
        "Noisy tenants",
        "One customer sends huge traffic.",
        "Per-tenant quotas isolate the blast radius."
      ),
      sc(
        "Background work",
        "Reports starve API requests.",
        "Separate queues protect interactive latency."
      ),
    ],
    keyPoints: [
      "Isolate resource pools",
      "Cap concurrency per dependency",
      "Contain failure to one compartment",
    ],
    tip:
      "Say 'isolation, not just limiting'. The value is that failures cannot cross compartments.",
  },
  {
    topic: "Idempotency",
    prompt: "What makes an operation idempotent, and how do you add idempotency to a non-idempotent API?",
    summary:
      "An idempotent operation has the same effect when repeated; for non-idempotent actions such as payments, accept an idempotency key and store the result per key.",
    analogy:
      "A ticket with a serial number: presenting it twice does not admit you twice.",
    explanation: [
      "HTTP GET, PUT and DELETE are idempotent by design; POST is not. Networks retry, so consumers must tolerate duplicates.",
      "With an idempotency key, the server records the key and outcome. A repeat returns the stored result instead of performing the effect again, which also handles concurrent duplicates.",
    ],
    example: ex(
      "Store the key with the result",
      `app.post("/payments", async (req, res) => {
  const key = req.get("idempotency-key");
  if (!key) return res.status(400).json({ error: "idempotency-key required" });

  const existing = await store.get(key);
  if (existing) return res.status(existing.status).json(existing.body);

  const charge = await payments.charge(req.body.amount, req.body.token);

  // Unique constraint on key prevents two concurrent inserts.
  await store.save(key, { status: 201, body: charge }, { expiresIn: 86400 });
  res.status(201).json(charge);
});`,
      "A repeated request returns the first result, not a second charge",
      "javascript"
    ),
    scenarios: [
      sc(
        "Payments",
        "A client retries after a timeout.",
        "The key prevents a double charge."
      ),
      sc(
        "Queues",
        "A message is delivered twice.",
        "Consumers deduplicate by event id."
      ),
      sc(
        "Provisioning",
        "A create request is replayed.",
        "Idempotency returns the existing resource."
      ),
    ],
    keyPoints: [
      "Repeating has the same effect",
      "POST needs an idempotency key",
      "Store the key and the outcome",
    ],
    tip:
      "Mention concurrent duplicates and a unique constraint. A read-then-write alone races.",
  },
  {
    topic: "Distributed transactions",
    prompt: "Why are distributed transactions hard, and what are the options?",
    summary:
      "A distributed transaction spans multiple services or databases, where atomic commit requires coordination; two-phase commit is strong but slow and fragile, so most systems use sagas or outbox patterns.",
    analogy:
      "Coordinating several banks to move money at once: they must all agree before anything is final, and a failure midway leaves things in limbo.",
    explanation: [
      "2PC asks participants to prepare, then commit, holding locks until everyone responds. It provides atomicity but a coordinator failure can block participants.",
      "Practical systems prefer eventual consistency: local transactions plus events, with compensation for failures. The outbox pattern avoids losing an event between the database write and the publish.",
    ],
    example: ex(
      "Transactional outbox",
      `// One local transaction writes the order and the event.
BEGIN;
insert into orders (id, status, total) values ($1, 'pending', $2);
insert into outbox (id, type, payload) values ($3, 'order.created', $4);
COMMIT;

// A relay reads the outbox and publishes; at-least-once delivery.
// Consumers deduplicate by event id, so retries are safe.`,
      "The database commit and the event intent are atomic",
      "javascript"
    ),
    scenarios: [
      sc(
        "Order and payment",
        "Both must succeed or be compensated.",
        "A saga coordinates steps with explicit failure handling."
      ),
      sc(
        "Event loss",
        "A publish fails after commit.",
        "The outbox stores the event in the same transaction."
      ),
      sc(
        "Strong consistency",
        "A bank ledger cannot be eventually consistent.",
        "Constrain the transaction to one database."
      ),
    ],
    keyPoints: [
      "Atomicity across services needs coordination",
      "2PC is strong but slow and fragile",
      "Prefer sagas, compensation and outbox",
    ],
    tip:
      "Say 'avoid distributed transactions by designing boundaries'. Most problems are modelling problems.",
    diagram: flow("Outbox relay", [
      ["Local tx", "Write state and event together."],
      ["Outbox", "Events stored durably."],
      ["Relay", "Reads and publishes events."],
      ["Consumer", "Processes idempotently."],
      ["Cleanup", "Marks published, retries failures."],
    ]),
  },
  {
    topic: "Saga pattern",
    prompt: "How does the saga pattern handle a multi-service business transaction?",
    summary:
      "A saga runs a sequence of local transactions, each publishing an event or invoking the next step, and compensates earlier steps when a later step fails.",
    analogy:
      "A travel booking: book the flight, then the hotel, then the car; if the car fails, cancel the hotel and the flight in reverse order.",
    explanation: [
      "Choreography lets services react to events with no central coordinator; orchestration uses a coordinator that tells each step what to do. Orchestration is easier to reason about; choreography is more decoupled.",
      "Compensations must be idempotent and may themselves fail, so you need retries and a terminal failed state. Sagas provide eventual consistency, not atomicity.",
    ],
    example: ex(
      "Orchestrated saga",
      `async function placeOrder(order) {
  const reservation = await inventory.reserve(order);   // step 1
  try {
    const payment = await payments.charge(order);       // step 2
    try {
      await shipping.schedule(order);                   // step 3
      return { status: "confirmed", reservation, payment };
    } catch (error) {
      await payments.refund(payment.id);                // compensate 2
      throw error;
    }
  } catch (error) {
    await inventory.release(reservation.id);            // compensate 1
    throw error;
  }
}`,
      "Each success has a matching compensation on failure",
      "javascript"
    ),
    scenarios: [
      sc(
        "E-commerce checkout",
        "Inventory, payment and shipping are separate services.",
        "A saga confirms all three or compensates the completed steps."
      ),
      sc(
        "Travel booking",
        "Flights, hotels and cars are independent suppliers.",
        "Compensate in reverse order when one fails."
      ),
      sc(
        "Long-running workflows",
        "Steps take minutes or days.",
        "Persist saga state and resume after restarts."
      ),
    ],
    keyPoints: [
      "Local transactions plus compensation",
      "Choreography or orchestration",
      "Eventual consistency, not atomicity",
    ],
    tip:
      "Say 'every step needs a compensating action'. That is the core of saga design.",
    diagram: flow("Saga with compensation", [
      ["Reserve", "Inventory holds stock."],
      ["Charge", "Payment is taken."],
      ["Ship", "Shipping is scheduled."],
      ["Failure", "A later step fails."],
      ["Compensate", "Refund and release in reverse."],
    ]),
  },
];

export default lessons;
