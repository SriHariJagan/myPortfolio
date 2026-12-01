import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Singleton",
    prompt: "What is the Singleton pattern, and when is it harmful?",
    summary:
      "Singleton guarantees one instance of a class and a global access point to it, which is convenient for shared configuration but easy to overuse.",
    analogy:
      "One building reception desk: everyone shares it, and there is exactly one.",
    explanation: [
      "A static field plus a static accessor creates the instance lazily. Module systems already give you a singleton per imported module.",
      "The downside is hidden global state: tests interfere, dependencies are implicit, and concurrency needs care. Prefer injecting a shared instance instead of reaching for a global.",
    ],
    example: ex(
      "Lazy singleton",
      `class Config {
  static #instance = null;

  static get() {
    if (Config.#instance === null) {
      Config.#instance = new Config();
    }
    return Config.#instance;
  }

  #values = new Map();

  set(key, value) { this.#values.set(key, value); }
  get(key) { return this.#values.get(key); }
}

Config.get() === Config.get(); // true
Config.get().set("region", "eu");
Config.get().get("region");     // "eu"`,
      "One shared instance, created on first use"
    ),
    scenarios: [
      sc(
        "Configuration",
        "The app needs one parsed config object.",
        "A module-level export is usually simpler than a class singleton."
      ),
      sc(
        "Connection pools",
        "A pool must be shared across the process.",
        "Expose one instance, but inject it where possible."
      ),
      sc(
        "Testing",
        "Global state leaks between tests.",
        "Prefer dependency injection so each test gets a fresh instance."
      ),
    ],
    keyPoints: [
      "One instance, global access",
      "Module exports are often enough",
      "Hidden global state hurts tests",
    ],
    tip:
      "Name the downside before the upside. Interviewers like hearing that Singleton is often an anti-pattern.",
  },
  {
    topic: "Factory",
    prompt: "What problem does the Factory pattern solve?",
    summary:
      "A factory centralises object creation, so callers ask for a product by intent instead of choosing and configuring a concrete class.",
    analogy:
      "Ordering 'a coffee' at a counter instead of assembling the machine, beans and cup yourself.",
    explanation: [
      "The factory decides which concrete type to build and how to configure it. Callers depend only on the returned contract.",
      "It removes duplicated construction logic and makes it easy to add a new variant in one place. Keep the factory small; a giant conditional factory often wants a registry.",
    ],
    example: ex(
      "Create by intent",
      `function createNotification(channel) {
  if (channel === "email") {
    return { send: (message) => "email: " + message };
  }
  if (channel === "sms") {
    return { send: (message) => "sms: " + message };
  }
  throw new Error("unknown channel: " + channel);
}

const notifier = createNotification("sms");
notifier.send("hello");   // "sms:hello"`,
      "Callers never name a concrete class"
    ),
    scenarios: [
      sc(
        "Notification channels",
        "Email, SMS and push share a send contract.",
        "The factory maps the chosen channel to an implementation."
      ),
      sc(
        "Database drivers",
        "The connection type depends on configuration.",
        "One place reads config and returns the right client."
      ),
      sc(
        "Test data builders",
        "Tests need valid objects with sensible defaults.",
        "A factory keeps construction consistent across tests."
      ),
    ],
    keyPoints: [
      "Centralise construction",
      "Return a contract, not a concrete type",
      "Replace growing conditionals with a registry",
    ],
    tip:
      "Say what the caller stops knowing: the class name and its setup. That is the value.",
  },
  {
    topic: "Abstract Factory",
    prompt: "How does an Abstract Factory differ from a simple Factory?",
    summary:
      "An Abstract Factory creates a family of related products that must be used together, such as a matching button and input for one theme.",
    analogy:
      "Buying a matching furniture set: the sofa, table and lamp share one style, and the set chooses all three.",
    explanation: [
      "A simple factory returns one product. An abstract factory exposes several creation methods so every product comes from the same family.",
      "This prevents mixing incompatible variants — a dark button with a light input — and lets you swap the whole family in one place.",
    ],
    example: ex(
      "One factory per family",
      `function lightTheme() {
  return {
    button: () => "light button",
    input: () => "light input",
  };
}

function darkTheme() {
  return {
    button: () => "dark button",
    input: () => "dark input",
  };
}

function renderUi(theme) {
  return [theme.button(), theme.input()];
}

renderUi(darkTheme());   // ["dark button", "dark input"]
renderUi(lightTheme());  // ["light button", "light input"]`,
      "All products in a render come from one family"
    ),
    scenarios: [
      sc(
        "Theming",
        "Light and dark variants must not mix.",
        "Each theme factory supplies a consistent set."
      ),
      sc(
        "Cross-platform UI",
        "Desktop and mobile widgets differ.",
        "One factory per platform keeps components matched."
      ),
      sc(
        "Cloud providers",
        "Storage, queue and database belong to one vendor.",
        "The factory prevents accidental cross-vendor mixing."
      ),
    ],
    keyPoints: [
      "Creates families, not single objects",
      "Guarantees compatible products",
      "Swap the whole family at once",
    ],
    tip:
      "Contrast with Factory in one line: one product versus a matched set. That is the interview distinction.",
  },
  {
    topic: "Builder",
    prompt: "What is the Builder pattern, and when is it better than a constructor?",
    summary:
      "Builder constructs a complex object step by step, separating configuration from creation and avoiding huge parameter lists.",
    analogy:
      "Ordering a sandwich by choosing bread, filling and sauce one step at a time instead of reciting a 12-argument order.",
    explanation: [
      "Each method configures one aspect and returns `this`, so calls chain. `build()` validates and returns the finished object.",
      "It excels when many options are optional or order-independent. For two or three parameters, a plain constructor is clearer.",
    ],
    example: ex(
      "Fluent query builder",
      `class QueryBuilder {
  #parts = [];

  select(...columns) {
    this.#parts.push("select " + columns.join(", "));
    return this;
  }

  from(table) {
    this.#parts.push("from " + table);
    return this;
  }

  where(condition) {
    this.#parts.push("where " + condition);
    return this;
  }

  build() {
    return this.#parts.join(" ");
  }
}

new QueryBuilder()
  .select("id", "name")
  .from("users")
  .where("active = true")
  .build();
// "select id, name from users where active = true"`,
      "Each step is optional and order-independent"
    ),
    scenarios: [
      sc(
        "Query builders",
        "Queries vary by filters and options.",
        "Chained steps keep call sites readable."
      ),
      sc(
        "HTTP clients",
        "Requests combine headers, body and timeout.",
        "A builder avoids a dozen positional arguments."
      ),
      sc(
        "Test fixtures",
        "Only a few fields differ per test.",
        "Start from defaults and override what matters."
      ),
    ],
    keyPoints: [
      "Step-by-step construction",
      "Chainable methods returning this",
      "Validate once in build()",
    ],
    tip:
      "Mention the trade-off: Builder adds code. Use it when options are many and mostly optional.",
  },
  {
    topic: "Adapter",
    prompt: "What does the Adapter pattern do, and when do you need it?",
    summary:
      "Adapter wraps an incompatible interface and exposes the interface your code expects, translating calls without changing either side.",
    analogy:
      "A travel power adapter lets a foreign plug fit your socket; neither the device nor the wall changes.",
    explanation: [
      "You reach for it when integrating a legacy module, a third-party SDK, or a class whose method names and shapes do not match your port.",
      "The adapter contains no business logic — only translation. Keeping it thin makes it easy to delete when the dependency changes.",
    ],
    example: ex(
      "Wrap a legacy logger",
      `class LegacyLogger {
  writeLine(text) {
    return "LEGACY " + text;
  }
}

class LoggerAdapter {
  constructor(legacy) {
    this.legacy = legacy;
  }

  info(message) {
    return this.legacy.writeLine("[info] " + message);
  }

  error(message) {
    return this.legacy.writeLine("[error] " + message);
  }
}

const log = new LoggerAdapter(new LegacyLogger());
log.info("started");   // "LEGACY [info] started"`,
      "The rest of the app sees only info/error"
    ),
    scenarios: [
      sc(
        "Third-party SDKs",
        "A vendor client has an awkward API.",
        "Wrap it in your own port to isolate the dependency."
      ),
      sc(
        "Legacy migration",
        "Old modules must work beside new code.",
        "Adapters let both sides keep their own interfaces."
      ),
      sc(
        "Testing",
        "A real client cannot run in CI.",
        "Adapt a fake to the same port."
      ),
    ],
    keyPoints: [
      "Translate one interface into another",
      "No business logic inside",
      "Isolates third-party dependencies",
    ],
    tip:
      "Say 'the adapter has no opinions'. If it starts making decisions, the logic belongs elsewhere.",
  },
  {
    topic: "Decorator",
    prompt: "How does the Decorator pattern add behaviour without subclassing?",
    summary:
      "Decorator wraps an object in another object that implements the same interface, adding behaviour before or after delegating to the wrapped instance.",
    analogy:
      "Wearing a raincoat over your clothes adds protection without changing the clothes underneath.",
    explanation: [
      "Because the wrapper has the same interface, it can substitute for the original and stack with other decorators in any order.",
      "Logging, retries, caching and timing are classic uses. It avoids a subclass explosion for every combination of features.",
    ],
    example: ex(
      "Stack retry around a call",
      `function withRetry(fn, attempts = 3) {
  return async (...args) => {
    let lastError;

    for (let i = 0; i < attempts; i++) {
      try {
        return await fn(...args);
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError;
  };
}

async function fetchQuote() {
  return { text: "stay curious" };
}

const resilient = withRetry(fetchQuote, 3);
await resilient();   // same call shape, now retried`,
      "The caller sees the same function; retries are transparent"
    ),
    scenarios: [
      sc(
        "Resilience",
        "A flaky network call needs retries.",
        "Wrap the call instead of editing every caller."
      ),
      sc(
        "Observability",
        "Timing and logging around service methods.",
        "A decorator keeps metrics out of business code."
      ),
      sc(
        "Caching",
        "Expensive reads repeat.",
        "A caching decorator sits in front of the real implementation."
      ),
    ],
    keyPoints: [
      "Same interface as the wrapped object",
      "Behaviours compose by stacking",
      "Avoids subclass combinations",
    ],
    tip:
      "Emphasise that decorators are interchangeable and stackable. Order can change behaviour, so state it.",
    diagram: flow("Decorator stack", [
      ["Caller", "Calls the outermost wrapper."],
      ["Before", "Adds logging or timing."],
      ["Delegate", "Calls the wrapped object."],
      ["After", "Records the result or retries."],
      ["Inner", "The real implementation runs."],
    ]),
  },
  {
    topic: "Facade",
    prompt: "What is the Facade pattern, and how is it different from Adapter?",
    summary:
      "Facade provides one simplified interface over a set of subsystems, hiding their coordination; Adapter translates a single incompatible interface.",
    analogy:
      "A hotel concierge: one desk handles taxis, tickets and recommendations instead of you visiting five counters.",
    explanation: [
      "The facade orchestrates several components in the right order and exposes a task-level API such as `checkout(order)`.",
      "It does not replace the subsystems; advanced callers can still use them directly. Adapter changes shape, Facade reduces complexity.",
    ],
    example: ex(
      "One call, several subsystems",
      `class Inventory {
  reserve(order) { return "reserved:" + order.id; }
}

class Payments {
  charge(order) { return "charged:" + order.total; }
}

class Shipping {
  schedule(order) { return "shipped:" + order.id; }
}

class CheckoutFacade {
  constructor() {
    this.inventory = new Inventory();
    this.payments = new Payments();
    this.shipping = new Shipping();
  }

  place(order) {
    return [
      this.inventory.reserve(order),
      this.payments.charge(order),
      this.shipping.schedule(order),
    ];
  }
}

new CheckoutFacade().place({ id: 7, total: 42 });`,
      "Callers invoke one method instead of three subsystems"
    ),
    scenarios: [
      sc(
        "Checkout flows",
        "Inventory, payment and shipping must run in order.",
        "A facade encodes the sequence once."
      ),
      sc(
        "SDK ergonomics",
        "A library exposes many low-level modules.",
        "A facade offers the common path with sane defaults."
      ),
      sc(
        "Legacy integration",
        "New code should not see old complexity.",
        "The facade becomes the single entry point."
      ),
    ],
    keyPoints: [
      "Simplifies a subsystem",
      "Orchestrates calls in order",
      "Subsystems remain available",
    ],
    tip:
      "Contrast with Adapter explicitly: Facade simplifies many, Adapter translates one.",
  },
  {
    topic: "Proxy",
    prompt: "What is the Proxy pattern, and what kinds of control does it add?",
    summary:
      "Proxy stands in for another object and controls access to it, adding lazy loading, caching, validation, logging or permissions.",
    analogy:
      "A celebrity's assistant: requests go through them, and they decide what reaches the celebrity.",
    explanation: [
      "The proxy implements the same interface as the real subject, so callers cannot tell the difference. It may create the real object lazily.",
      "Unlike Decorator, which adds behaviour, Proxy usually controls or gates access. A virtual proxy defers creation; a protection proxy checks permissions.",
    ],
    example: ex(
      "Caching proxy",
      `class UserApi {
  async fetchUser(id) {
    return { id, name: "User " + id };   // pretend network call
  }
}

class CachedUserApi {
  constructor(api) {
    this.api = api;
    this.cache = new Map();
  }

  async fetchUser(id) {
    if (this.cache.has(id)) return this.cache.get(id);

    const user = await this.api.fetchUser(id);
    this.cache.set(id, user);
    return user;
  }
}

const api = new CachedUserApi(new UserApi());
await api.fetchUser(1);
await api.fetchUser(1);   // served from cache`,
      "Callers hold the proxy and never touch the real API directly"
    ),
    scenarios: [
      sc(
        "Lazy loading",
        "A heavy object is expensive to create.",
        "Create it on first use through a virtual proxy."
      ),
      sc(
        "Access control",
        "Only admins may call some methods.",
        "A protection proxy checks permissions before delegating."
      ),
      sc(
        "API caching",
        "Repeated reads hit a remote service.",
        "A caching proxy reduces load transparently."
      ),
    ],
    keyPoints: [
      "Same interface as the real subject",
      "Controls or gates access",
      "Virtual, protection and caching variants",
    ],
    tip:
      "Say what the proxy controls: creation, permissions or caching. That separates it from Decorator.",
  },
  {
    topic: "Strategy",
    prompt: "How does the Strategy pattern replace conditional logic?",
    summary:
      "Strategy encapsulates interchangeable algorithms behind one interface, letting the client choose the behaviour at runtime.",
    analogy:
      "A navigation app offering driving, walking and cycling: same request, different algorithm.",
    explanation: [
      "Each strategy implements the same method. The context holds a strategy and delegates, so adding a new algorithm does not touch the context.",
      "It is the clean answer to long `if/else` or `switch` chains that select behaviour. A map from key to strategy is a compact implementation.",
    ],
    example: ex(
      "Swappable pricing rules",
      `const shippingStrategies = {
  standard: () => 5,
  express: () => 15,
  free: () => 0,
};

function shippingCost(strategy, order) {
  const rule = shippingStrategies[strategy] ?? shippingStrategies.standard;
  return rule(order);
}

shippingCost("express", { total: 100 }); // 15
shippingCost("free", { total: 100 });    // 0`,
      "Adding a strategy is adding one function"
    ),
    scenarios: [
      sc(
        "Pricing",
        "Different customer tiers pay differently.",
        "Each pricing rule is a strategy."
      ),
      sc(
        "Sorting",
        "The sort order is chosen at runtime.",
        "Comparators are strategies."
      ),
      sc(
        "Compression",
        "Choose gzip or brotli by request.",
        "The server swaps the algorithm behind one interface."
      ),
    ],
    keyPoints: [
      "One interface, many algorithms",
      "Choose at runtime",
      "Removes type-switch chains",
    ],
    tip:
      "Point out that Strategy is a function in modern JavaScript. You rarely need classes for it.",
  },
  {
    topic: "Observer",
    prompt: "How does the Observer pattern decouple a publisher from its subscribers?",
    summary:
      "Observer lets subjects notify a list of subscribers when state changes, so producers and consumers stay independent.",
    analogy:
      "A newsletter: the writer publishes once, and every subscriber receives a copy without the writer knowing them.",
    explanation: [
      "The subject keeps handlers and calls them on change. Subscribers register and unsubscribe, which is the basis of event emitters and reactive stores.",
      "Watch for leaks: always return or store an unsubscribe function, and avoid notifying during notification if handlers can mutate the list.",
    ],
    example: ex(
      "Minimal event bus",
      `class EventBus {
  #handlers = new Map();

  on(event, handler) {
    if (!this.#handlers.has(event)) this.#handlers.set(event, new Set());
    this.#handlers.get(event).add(handler);

    return () => this.#handlers.get(event)?.delete(handler);
  }

  emit(event, payload) {
    for (const handler of this.#handlers.get(event) ?? []) {
      handler(payload);
    }
  }
}

const bus = new EventBus();
const stop = bus.on("order", (order) => console.log("ship", order.id));
bus.emit("order", { id: 7 });
stop();   // unsubscribed`,
      "The emitter never imports the subscriber"
    ),
    scenarios: [
      sc(
        "UI state",
        "Several components react to one store.",
        "Subscriptions keep rendering independent of state updates."
      ),
      sc(
        "Domain events",
        "Order placement triggers email and analytics.",
        "Handlers are added without editing the order service."
      ),
      sc(
        "Cleanup",
        "A component unmounts but still reacts.",
        "Always unsubscribe to avoid leaks."
      ),
    ],
    keyPoints: [
      "Subject notifies subscribers",
      "Subscribe and unsubscribe",
      "Great for events, risky for hidden coupling",
    ],
    tip:
      "Mention the leak risk. Returning an unsubscribe function is the practical detail that matters.",
  },
  {
    topic: "Command",
    prompt: "What does the Command pattern encapsulate, and what does that enable?",
    summary:
      "Command turns a request into an object with execute and often undo, enabling queues, logging, retries and undo/redo.",
    analogy:
      "A restaurant order slip: the waiter writes the request, the kitchen executes it, and the slip can be queued or cancelled.",
    explanation: [
      "Because the request is data, it can be stored, serialised, delayed or replayed. Each command knows the receiver and the operation.",
      "Undo works when each command records enough state to reverse itself. A stack of commands becomes the history.",
    ],
    example: ex(
      "Undoable text command",
      `class AddText {
  constructor(editor, text) {
    this.editor = editor;
    this.text = text;
  }

  execute() {
    this.editor.text += this.text;
  }

  undo() {
    this.editor.text = this.editor.text.slice(0, -this.text.length);
  }
}

const editor = { text: "" };
const history = [];

function run(command) {
  command.execute();
  history.push(command);
}

function undo() {
  history.pop()?.undo();
}

run(new AddText(editor, "hello"));
run(new AddText(editor, " world"));
editor.text;  // "hello world"
undo();
editor.text;  // "hello"`,
      "Each command knows how to reverse itself"
    ),
    scenarios: [
      sc(
        "Editors",
        "Users expect undo and redo.",
        "A command stack records reversible operations."
      ),
      sc(
        "Job queues",
        "Work must be queued and retried.",
        "Commands serialise the request for a worker."
      ),
      sc(
        "Audit logs",
        "Every action must be recorded.",
        "Commands are the action log."
      ),
    ],
    keyPoints: [
      "Request as an object",
      "Enables queueing, logging and undo",
      "Undo needs reversible state",
    ],
    tip:
      "Name one capability beyond undo — queueing or audit — to show the pattern is broader than a history stack.",
  },
  {
    topic: "Repository",
    prompt: "What is the Repository pattern, and what should it hide?",
    summary:
      "Repository mediates between the domain and data mapping, exposing collection-like operations while hiding SQL, ORM and storage details.",
    analogy:
      "A librarian: you ask for a book by title or topic, and you never need to know the shelving system.",
    explanation: [
      "The domain calls `findById` or `save`; the repository translates to queries. Swapping the database becomes an infrastructure change.",
      "Keep it collection-oriented and avoid leaking query builders into the domain. For complex reporting, a separate read model is better than a bloated repository.",
    ],
    example: ex(
      "Collection-like data access",
      `class UserRepository {
  constructor(db) {
    this.db = db;
  }

  async findById(id) {
    const row = await this.db.query(
      "select id, name, email from users where id = $1",
      [id]
    );
    return row ? { id: row.id, name: row.name, email: row.email } : null;
  }

  async save(user) {
    await this.db.query(
      "insert into users (id, name, email) values ($1, $2, $3)",
      [user.id, user.name, user.email]
    );
    return user;
  }
}

// the service depends on the repository, not on SQL`,
      "The domain sees a collection, not a database"
    ),
    scenarios: [
      sc(
        "Domain services",
        "Business rules should not contain SQL.",
        "The repository keeps queries at the infrastructure edge."
      ),
      sc(
        "Testing",
        "Tests need fast, isolated data access.",
        "An in-memory repository implements the same interface."
      ),
      sc(
        "Storage migration",
        "The database may change.",
        "Only the repository implementation changes."
      ),
    ],
    keyPoints: [
      "Hides storage and query details",
      "Collection-like API for the domain",
      "One repository per aggregate",
    ],
    tip:
      "Warn against a repository that exposes raw queries. That defeats the abstraction it exists to provide.",
  },
  {
    topic: "Dependency Injection",
    prompt: "How is Dependency Injection used as a pattern rather than a framework?",
    summary:
      "Dependency Injection supplies an object's collaborators from outside, usually through the constructor, so the object depends on contracts instead of concrete implementations.",
    analogy:
      "A contractor arrives with the right tools for the job instead of welding one universal tool into every machine.",
    explanation: [
      "The class declares its dependencies and never creates them. A composition root builds the graph once, which keeps construction out of business logic.",
      "It enables testing with fakes, environment-specific adapters and clearer dependencies. Containers automate wiring, but hand-written injection is often enough.",
    ],
    example: ex(
      "Constructor injection and manual wiring",
      `class OrderService {
  constructor({ repo, mailer, clock }) {
    this.repo = repo;
    this.mailer = mailer;
    this.clock = clock;
  }

  async place(order) {
    const saved = await this.repo.save({ ...order, at: this.clock() });
    await this.mailer.send("order confirmed: " + saved.id);
    return saved;
  }
}

// composition root
const service = new OrderService({
  repo: new OrderRepository(db),
  mailer: new EmailMailer(smtp),
  clock: () => new Date(),
});

// test
const tested = new OrderService({
  repo: { save: async (o) => ({ ...o, id: 1 }) },
  mailer: { send: async () => {} },
  clock: () => new Date(0),
});`,
      "The service declares needs; the outside world supplies them"
    ),
    scenarios: [
      sc(
        "Application startup",
        "One place builds the object graph.",
        "A composition root keeps wiring visible and testable."
      ),
      sc(
        "Testing",
        "A test needs a deterministic dependency.",
        "Inject a fake clock or repository."
      ),
      sc(
        "Multiple environments",
        "Dev, staging and production differ.",
        "Swap adapters without touching domain code."
      ),
    ],
    keyPoints: [
      "Dependencies come from outside",
      "Constructor injection is explicit",
      "Wire once at the composition root",
    ],
    tip:
      "State that a DI container is optional. The pattern is about inversion of control, not a library.",
  },
];

export default lessons;
