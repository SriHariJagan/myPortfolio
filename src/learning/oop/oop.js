import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Classes and objects",
    prompt: "What is the difference between a class and an object?",
    summary:
      "A class is a blueprint that defines state and behaviour; an object is a concrete instance created from it with its own state.",
    analogy:
      "A class is a cookie cutter; each object is a cookie. The cutter defines the shape, but every cookie is a separate thing.",
    explanation: [
      "The class declares fields (state) and methods (behaviour). `new` allocates an instance and runs the constructor to initialise its fields.",
      "Instances share the class's methods through the prototype chain but own their data. Two accounts from the same class have independent balances.",
    ],
    example: ex(
      "One class, independent instances",
      `class BankAccount {
  constructor(owner, balance = 0) {
    this.owner = owner;
    this.balance = balance;
  }

  deposit(amount) {
    this.balance += amount;
    return this.balance;
  }

  withdraw(amount) {
    if (amount > this.balance) throw new Error("insufficient funds");
    this.balance -= amount;
    return this.balance;
  }
}

const ada = new BankAccount("Ada", 100);
const grace = new BankAccount("Grace");

ada.deposit(50);     // 150
grace.balance;       // 0 — nothing shared`,
      "Each object has its own fields; methods come from the class"
    ),
    scenarios: [
      sc(
        "Domain models",
        "Orders, users and invoices are represented in code.",
        "A class captures the rules; each record is an object with real data."
      ),
      sc(
        "UI components",
        "Many cards render from one definition.",
        "The component is the class; each rendered card holds its own props and state."
      ),
      sc(
        "Test data",
        "Tests need several independent records.",
        "Create one object per case so mutations cannot leak between tests."
      ),
    ],
    keyPoints: [
      "Class = definition; object = instance",
      "Fields are per object; methods are shared",
      "`new` initialises state through the constructor",
    ],
    tip:
      "Say 'the class is a type, the object is a value'. That sentence clears up most confusion immediately.",
  },
  {
    topic: "Encapsulation",
    prompt: "What is encapsulation, and why is hiding state not the whole story?",
    summary:
      "Encapsulation protects an object's invariants by keeping state private and exposing only operations that preserve those rules.",
    analogy:
      "An ATM: you deposit and withdraw through a controlled interface; you never reach into the vault directly.",
    explanation: [
      "Private fields prevent outside code from putting the object into an invalid state. Every public method becomes a place to validate input.",
      "The goal is invariants, not secrecy. Getters that expose raw mutable internals break encapsulation just as much as public fields do.",
    ],
    example: ex(
      "Private state with validated operations",
      `class Wallet {
  #balance = 0;

  deposit(amount) {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("amount must be a positive number");
    }
    this.#balance += amount;
    return this;
  }

  withdraw(amount) {
    if (amount > this.#balance) throw new Error("insufficient funds");
    this.#balance -= amount;
    return this;
  }

  get balance() {
    return this.#balance;      // read-only view
  }
}

const wallet = new Wallet();
wallet.deposit(20).withdraw(5);
wallet.balance;   // 15
wallet.#balance;  // SyntaxError: private field`,
      "All writes pass through validation; reads cannot mutate"
    ),
    scenarios: [
      sc(
        "Money handling",
        "Balances must never go negative.",
        "Private state plus validated methods makes the invariant impossible to bypass."
      ),
      sc(
        "Permissions",
        "A session must not be edited from outside.",
        "Expose specific actions instead of a mutable role field."
      ),
      sc(
        "Caches",
        "Internal maps must not leak mutable references.",
        "Return copies or read-only views so callers cannot corrupt the cache."
      ),
    ],
    keyPoints: [
      "Private state protects invariants",
      "Validate at every public entry point",
      "Do not leak mutable internals",
    ],
    tip:
      "Define the invariant first: 'balance is never negative'. Encapsulation is the mechanism that enforces it.",
  },
  {
    topic: "Abstraction",
    prompt: "What is abstraction, and how does it differ from encapsulation?",
    summary:
      "Abstraction exposes what an object does through a stable contract while hiding how it does it, letting callers depend on behaviour instead of implementation.",
    analogy:
      "Car pedals: you know what the accelerator does without knowing anything about fuel injection.",
    explanation: [
      "Encapsulation hides data; abstraction hides implementation choices. A payment interface promises `charge(amount)` regardless of provider.",
      "Good abstractions are stable and small. If callers must know which implementation they hold, the abstraction is leaking.",
    ],
    example: ex(
      "One contract, many providers",
      `class PaymentProcessor {
  charge(amount) {
    throw new Error("subclass must implement charge");
  }
}

class StripeProcessor extends PaymentProcessor {
  charge(amount) { return "stripe:" + amount; }
}

class LedgerProcessor extends PaymentProcessor {
  charge(amount) { return "ledger:" + amount; }
}

function checkout(processor, amount) {
  return processor.charge(amount);   // knows only the contract
}

checkout(new StripeProcessor(), 25); // "stripe:25"
checkout(new LedgerProcessor(), 25); // "ledger:25"`,
      "checkout never mentions a provider name"
    ),
    scenarios: [
      sc(
        "Payment providers",
        "The business can switch gateways.",
        "Code depends on the charge contract, not Stripe or PayPal."
      ),
      sc(
        "Storage backends",
        "Local disk in dev, object storage in production.",
        "A save/read contract keeps callers unchanged."
      ),
      sc(
        "Notification channels",
        "Email today, SMS tomorrow.",
        "A send contract isolates the transport decision."
      ),
    ],
    keyPoints: [
      "Contract over implementation",
      "Callers should not know the concrete type",
      "Small stable interfaces age well",
    ],
    tip:
      "Abstraction is only worth it when implementations vary or you need to test around them. Otherwise it is ceremony.",
  },
  {
    topic: "Inheritance",
    prompt: "When is inheritance the right tool, and what are its risks?",
    summary:
      "Inheritance models an IS-A relationship: a subclass reuses and refines a parent's behaviour while adding or overriding members.",
    analogy:
      "A breed inherits traits from its species, then adds its own characteristics.",
    explanation: [
      "Use it only when every subclass genuinely is a substitute for the parent. `extends` plus `super` gives shared behaviour and overriding.",
      "Deep hierarchies create fragile base classes: a parent change can silently break children. Prefer shallow trees and composition for reuse.",
    ],
    example: ex(
      "Extending and overriding",
      `class Animal {
  constructor(name) { this.name = name; }
  speak() { return this.name + " makes a sound"; }
}

class Dog extends Animal {
  speak() { return this.name + " barks"; }
}

class Puppy extends Dog {
  speak() { return super.speak() + " softly"; }
}

new Animal("Generic").speak(); // "Generic makes a sound"
new Dog("Rex").speak();        // "Rex barks"
new Puppy("Bo").speak();       // "Bo barks softly"`,
      "`super` calls the parent implementation deliberately"
    ),
    scenarios: [
      sc(
        "Framework base classes",
        "Shared lifecycle with overridable hooks.",
        "A base class owns the flow; subclasses fill in the steps."
      ),
      sc(
        "Exception hierarchies",
        "Domain errors share a common base.",
        "Callers can catch the base and still inspect the specific type."
      ),
      sc(
        "UI widgets",
        "Many controls share focus and render logic.",
        "Inherit shared mechanics, not domain behaviour."
      ),
    ],
    keyPoints: [
      "Only for a true IS-A relationship",
      "Keep hierarchies shallow",
      "Overriding must preserve the parent's contract",
    ],
    tip:
      "If you cannot say 'a Dog is an Animal' without hesitation, use composition instead.",
  },
  {
    topic: "Polymorphism",
    prompt: "What is polymorphism, and how does it remove conditional logic?",
    summary:
      "Polymorphism lets different types answer the same call in their own way, so callers write one code path instead of branching on type.",
    analogy:
      "The same 'play' button works on a phone, a laptop and a TV — the device decides what playing means.",
    explanation: [
      "Dynamic dispatch selects the implementation at runtime from the object's actual type. In JavaScript, any object with a matching method participates (duck typing).",
      "Polymorphism replaces `if (type === ...)` chains. Adding a new shape means adding a class, not editing every switch.",
    ],
    example: ex(
      "One call, many behaviours",
      `class Circle {
  constructor(radius) { this.radius = radius; }
  area() { return Math.PI * this.radius ** 2; }
}

class Square {
  constructor(side) { this.side = side; }
  area() { return this.side ** 2; }
}

const shapes = [new Circle(2), new Square(3)];

const total = shapes.reduce((sum, shape) => sum + shape.area(), 0);
// 12.566 + 9 = 21.566...`,
      "The loop never asks which kind of shape it holds"
    ),
    scenarios: [
      sc(
        "Plugin systems",
        "Third parties provide implementations.",
        "The host calls the plugin contract; the plugin supplies the behaviour."
      ),
      sc(
        "Pricing rules",
        "Different customer types get different maths.",
        "Each strategy exposes the same price method."
      ),
      sc(
        "Rendering",
        "Several element types draw to the screen.",
        "One render call, type-specific drawing."
      ),
    ],
    keyPoints: [
      "Same call site, different implementations",
      "Dispatch happens at runtime",
      "Replaces type switches",
    ],
    tip:
      "Mention substitutability: polymorphism is only safe when every implementation honours the same contract.",
    diagram: flow("Polymorphic dispatch", [
      ["Caller", "Calls shape.area() once."],
      ["Runtime type", "The object knows its own class."],
      ["Dispatch", "The matching method is selected."],
      ["Implementation", "Circle or Square computes its own area."],
      ["Result", "The caller never branches on type."],
    ]),
  },
  {
    topic: "Composition",
    prompt: "What is composition, and why is it often preferred over inheritance?",
    summary:
      "Composition builds an object from other objects and delegates work to them, modelling a HAS-A relationship with flexible, replaceable parts.",
    analogy:
      "LEGO: a car is built from wheels, an engine and a chassis, and any part can be swapped without rebuilding the whole toy.",
    explanation: [
      "The whole owns its parts and their lifecycle. Behaviour comes from delegation: `this.engine.start()` rather than inheriting from Engine.",
      "Composition avoids fragile base classes and lets you vary behaviour at runtime by swapping a part. Prefer it when the relationship is HAS-A.",
    ],
    example: ex(
      "Delegating to parts",
      `class Engine {
  start() { return "engine on"; }
}

class GPS {
  locate() { return "locating"; }
}

class Car {
  constructor() {
    this.engine = new Engine();   // owned part
    this.gps = new GPS();
  }

  start() {
    return "car: " + this.engine.start();
  }
}

const car = new Car();
car.start();     // "car: engine on"
car.gps.locate(); // "locating"`,
      "The car owns its parts and forwards work to them"
    ),
    scenarios: [
      sc(
        "Services",
        "A use case needs a repository, a logger and a clock.",
        "Inject the collaborators and delegate; each stays independently testable."
      ),
      sc(
        "UI composition",
        "A page is assembled from smaller components.",
        "Composition keeps each piece focused and reusable."
      ),
      sc(
        "Game entities",
        "A player has health, inventory and movement.",
        "Mix behaviours instead of building a deep class tree."
      ),
    ],
    keyPoints: [
      "HAS-A, not IS-A",
      "Delegate instead of duplicating",
      "Parts can be swapped at runtime",
    ],
    tip:
      "Say 'composition over inheritance' only when behaviour varies. Inheritance is still fine for stable shared contracts.",
  },
  {
    topic: "Aggregation",
    prompt: "What is aggregation, and how does it differ from composition?",
    summary:
      "Aggregation is a weak HAS-A relationship: the whole references parts that exist independently and outlive it.",
    analogy:
      "A team and its players: disband the team and the players still exist and can join another team.",
    explanation: [
      "In composition the whole owns the part and destroys it. In aggregation the part is passed in and managed elsewhere.",
      "The distinction is about lifecycle and ownership, not about syntax. It affects deletion, persistence and how you model the database.",
    ],
    example: ex(
      "Shared parts with independent lifecycles",
      `class Player {
  constructor(name) { this.name = name; }
}

class Team {
  constructor(name) {
    this.name = name;
    this.members = [];     // references, not owned copies
  }

  add(player) {
    this.members.push(player);
  }
}

const ada = new Player("Ada");
const team = new Team("Core");
team.add(ada);

// deleting the team leaves ada intact
team.members = [];
ada.name;   // "Ada"`,
      "The team holds references; it does not own the players"
    ),
    scenarios: [
      sc(
        "Organisations",
        "Teams reference employees who exist independently.",
        "Removing a team must not delete people."
      ),
      sc(
        "Playlists",
        "Songs belong to a catalogue and appear in many playlists.",
        "Aggregation models the shared catalogue correctly."
      ),
      sc(
        "Courses",
        "Students enrol in several courses.",
        "Both sides reference a shared entity."
      ),
    ],
    keyPoints: [
      "Weak HAS-A",
      "Parts outlive the whole",
      "References are shared, not owned",
    ],
    tip:
      "Ask 'if I delete the whole, should the part disappear?'. Yes means composition; no means aggregation.",
    diagram: flow("Composition vs aggregation", [
      ["Relationship", "Both are HAS-A."],
      ["Ownership", "Composition owns; aggregation references."],
      ["Lifecycle", "Composition destroys parts; aggregation does not."],
      ["Creation", "Composition creates inside; aggregation receives from outside."],
      ["Database", "Composition cascades deletes; aggregation keeps rows."],
    ]),
  },
  {
    topic: "Association",
    prompt: "What is association, and how do you model its cardinality and direction?",
    summary:
      "Association is a general relationship where objects know about each other, with a cardinality (one-to-one, one-to-many, many-to-many) and an optional direction.",
    analogy:
      "Colleagues who know each other: the relationship exists, but neither person owns the other.",
    explanation: [
      "Composition and aggregation are special kinds of association. Plain association carries no ownership implication at all.",
      "Model only the navigation you need. Bidirectional links must be kept consistent on both sides, which is easy to get wrong.",
    ],
    example: ex(
      "A bidirectional association",
      `class Doctor {
  constructor(name) {
    this.name = name;
    this.patients = new Set();
  }

  assign(patient) {
    this.patients.add(patient);
    patient.doctor = this;      // keep both sides in sync
  }
}

class Patient {
  constructor(name) {
    this.name = name;
    this.doctor = null;
  }
}

const doctor = new Doctor("Dr. Lee");
const patient = new Patient("Sam");

doctor.assign(patient);
patient.doctor.name;        // "Dr. Lee"
doctor.patients.size;       // 1`,
      "One doctor has many patients; each patient has one doctor"
    ),
    scenarios: [
      sc(
        "Social graphs",
        "Users follow each other.",
        "Model follows as a directed association; followers is the reverse query."
      ),
      sc(
        "Orders and customers",
        "An order references the customer who placed it.",
        "A one-to-many association, usually navigated from the order."
      ),
      sc(
        "Teachers and students",
        "Many-to-many enrolment.",
        "Use a join entity rather than two long lists."
      ),
    ],
    keyPoints: [
      "Association is the general 'knows about' link",
      "Cardinality describes how many on each side",
      "Keep bidirectional links consistent",
    ],
    tip:
      "Name the cardinality and direction out loud before coding. Most relationship bugs are modelling bugs.",
  },
  {
    topic: "Dependency injection",
    prompt: "What is dependency injection, and why does it improve testability?",
    summary:
      "Dependency injection passes collaborators into an object instead of letting it construct them, so implementations can be swapped and faked in tests.",
    analogy:
      "Bringing your own tools to a job instead of using whatever the workshop happens to have bolted to the bench.",
    explanation: [
      "Constructor injection is the most explicit form: the class declares what it needs and never reaches for a global or a `new` internal dependency.",
      "Wiring happens once at the composition root. In tests you pass fakes; in production you pass real adapters, with no code change inside the class.",
    ],
    example: ex(
      "Inject the collaborators",
      `class UserService {
  constructor(repo, logger) {
    this.repo = repo;
    this.logger = logger;
  }

  async get(id) {
    this.logger.info("get user " + id);
    return this.repo.findById(id);
  }
}

// production wiring
const live = new UserService(new PostgresUserRepo(), console);

// test wiring
const fakeRepo = { findById: async (id) => ({ id, name: "Test" }) };
const fakeLogger = { info() {} };
const tested = new UserService(fakeRepo, fakeLogger);`,
      "The service contains no database or logging imports"
    ),
    scenarios: [
      sc(
        "Testing",
        "A service calls a payment API.",
        "Inject a fake gateway; tests stay fast and deterministic."
      ),
      sc(
        "Configuration",
        "Different environments need different adapters.",
        "Wire the real implementation at startup, not inside the class."
      ),
      sc(
        "Third-party clients",
        "A vendor SDK may be replaced.",
        "Depend on a small interface you control."
      ),
    ],
    keyPoints: [
      "Pass dependencies in, do not construct them",
      "Constructor injection is explicit",
      "Wire everything at the composition root",
    ],
    tip:
      "DI is a technique, not a framework. You can inject by hand in five lines; a container is optional.",
  },
  {
    topic: "Interface segregation",
    prompt: "What does interface segregation mean in practice?",
    summary:
      "Clients should not be forced to depend on methods they do not use; split a large interface into small role-specific contracts.",
    analogy:
      "A TV remote with only the buttons you actually need, instead of a 200-button universal remote.",
    explanation: [
      "A fat interface forces implementers to provide no-op or throwing methods, and forces callers to depend on unrelated behaviour.",
      "Split by client need: a Reader, a Writer and a Closer can be implemented separately. Small interfaces also produce smaller test fakes.",
    ],
    example: ex(
      "Split the fat contract",
      `// Fat interface: a simple printer must implement scan and fax
class Machine {
  print() { throw new Error("implement print"); }
  scan() { throw new Error("implement scan"); }
  fax() { throw new Error("implement fax"); }
}

// Segregated roles
class Printer {
  print() { throw new Error("implement print"); }
}
class Scanner {
  scan() { throw new Error("implement scan"); }
}

class BasicPrinter extends Printer {
  print() { return "printing"; }
}

class AllInOne extends Printer {
  print() { return "printing"; }
}
// scanning lives on a separate object when needed`,
      "BasicPrinter is not forced to fake scan or fax"
    ),
    scenarios: [
      sc(
        "Device APIs",
        "Not every device supports every feature.",
        "Role interfaces keep unsupported methods out of the contract."
      ),
      sc(
        "Service clients",
        "A read-only consumer should not see write methods.",
        "Split read and write APIs so permissions match the surface."
      ),
      sc(
        "Testing",
        "Fakes must implement every method of a port.",
        "Small ports mean small, obvious fakes."
      ),
    ],
    keyPoints: [
      "No unused methods in a contract",
      "Split by client role",
      "Smaller interfaces mean smaller fakes",
    ],
    tip:
      "If an implementation throws 'not supported', the interface is too broad. That is the practical test.",
  },
  {
    topic: "Abstract classes",
    prompt: "When should you use an abstract class instead of an interface?",
    summary:
      "An abstract class provides partial implementation and cannot be instantiated; subclasses inherit shared code and must complete the abstract parts.",
    analogy:
      "A recipe template that fixes the order of steps but leaves the actual filling to the chef.",
    explanation: [
      "Use an abstract class when subclasses share state or behaviour and differ in a few required operations. The base can define a template method that calls them.",
      "JavaScript has no `abstract` keyword, so you enforce it by throwing in the base method. TypeScript adds compile-time checking.",
    ],
    example: ex(
      "Template method on an abstract base",
      `class Shape {
  area() {
    throw new Error("subclass must implement area");
  }

  describe() {
    return "area=" + this.area().toFixed(2);   // template method
  }
}

class Circle extends Shape {
  constructor(radius) {
    super();
    this.radius = radius;
  }

  area() {
    return Math.PI * this.radius ** 2;
  }
}

new Circle(2).describe();   // "area=12.57"
new Shape();                // allowed, but describe() throws`,
      "Shared flow lives in the base; the variable step is abstract"
    ),
    scenarios: [
      sc(
        "Framework hooks",
        "A base class owns the lifecycle.",
        "Subclasses implement only the variable steps."
      ),
      sc(
        "Base entities",
        "Shared id and timestamps with a required validation step.",
        "Abstract methods force each entity to define its own rules."
      ),
      sc(
        "Parsers",
        "The reading loop is shared; decoding differs.",
        "A template method avoids duplicating the loop."
      ),
    ],
    keyPoints: [
      "Partial implementation, no direct instances",
      "Great for template methods",
      "Single inheritance limits flexibility",
    ],
    tip:
      "Interface for a pure contract; abstract class when you also want shared code or state.",
  },
  {
    topic: "Method overloading and overriding",
    prompt: "What is the difference between overloading and overriding?",
    summary:
      "Overloading provides several signatures for the same method name at compile time; overriding replaces a parent method with a subclass implementation at runtime.",
    analogy:
      "Overloading is one verb used with different objects ('open a door', 'open a file'). Overriding is the same instruction executed differently by a different worker.",
    explanation: [
      "JavaScript has no true overloading: a later method with the same name replaces the earlier one. Use optional or union parameters, or TypeScript overload signatures.",
      "Overriding requires an identical signature and must honour the parent's contract. `super` lets the subclass reuse the base behaviour.",
    ],
    example: ex(
      "Overriding, plus TypeScript overloads",
      `class Logger {
  log(message) {
    return "log: " + message;
  }
}

class TimestampLogger extends Logger {
  log(message) {
    return "[" + Date.now() + "] " + super.log(message);
  }
}

// TypeScript overload signatures (compile-time only):
// function parse(value: string): number;
// function parse(value: number): string;
// function parse(value: string | number) {
//   return typeof value === "string" ? Number(value) : String(value);
// }`,
      "Overriding is resolved at runtime; overloading is a compile-time convenience"
    ),
    scenarios: [
      sc(
        "API ergonomics",
        "A helper accepts either a string or an options object.",
        "Union parameters or overload signatures express both shapes."
      ),
      sc(
        "Framework hooks",
        "A subclass customises a lifecycle method.",
        "Override with the same signature and call super when needed."
      ),
      sc(
        "Debug output",
        "A class customises how it prints.",
        "Overriding toString or a log method changes behaviour everywhere."
      ),
    ],
    keyPoints: [
      "Overloading = same name, different parameters (compile time)",
      "Overriding = subclass replaces parent behaviour (runtime)",
      "JavaScript needs unions or TS signatures for overloading",
    ],
    tip:
      "Say which one happens at compile time and which at runtime. That distinction is the whole answer.",
  },
];

export default lessons;
