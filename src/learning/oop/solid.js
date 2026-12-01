import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Single Responsibility Principle",
    prompt: "What does the Single Responsibility Principle actually mean?",
    summary:
      "A module should have one reason to change — one actor or business concern it answers to — not merely one method.",
    analogy:
      "A restaurant separates the chef, the cashier and the cleaner. One person doing all three changes for three different reasons.",
    explanation: [
      "Responsibility means a source of change, not a count of functions. Pricing changes when finance changes; formatting changes when design changes; persistence changes when the database changes.",
      "When several actors drive one class, their changes collide. Split by the reason to change, not by line count.",
    ],
    example: ex(
      "Split by reason to change",
      `// Before: three actors, one class
class Invoice {
  constructor(lines) { this.lines = lines; }
  total() { return this.lines.reduce((s, l) => s + l.price * l.qty, 0); }
  save() { /* database concern */ }
  toPdf() { /* presentation concern */ }
}

// After
class Invoice {
  constructor(lines) { this.lines = lines; }
  total() { return this.lines.reduce((s, l) => s + l.price * l.qty, 0); }
}

class InvoiceRepository {
  save(invoice) { /* database concern */ }
}

class InvoicePdf {
  render(invoice) { /* presentation concern */ }
}`,
      "Finance, persistence and design can now change independently"
    ),
    scenarios: [
      sc(
        "God services",
        "One service handles auth, billing and email.",
        "Split by business capability so teams can change their part safely."
      ),
      sc(
        "Utility classes",
        "A helpers file grows in every direction.",
        "Group helpers by domain so unrelated changes do not touch one file."
      ),
      sc(
        "React components",
        "One component fetches, formats and renders.",
        "Separate data access from presentation to keep changes local."
      ),
    ],
    keyPoints: [
      "One reason to change, not one method",
      "Identify the actor behind each change",
      "Split by concern, not by size",
    ],
    tip:
      "Ask 'who asks for this to change?'. If two different people do, it is probably two responsibilities.",
  },
  {
    topic: "Open/Closed Principle",
    prompt: "What does 'open for extension, closed for modification' mean?",
    summary:
      "You should be able to add new behaviour without editing existing, tested code — usually by adding a new implementation behind a stable contract.",
    analogy:
      "A power strip is closed to rewiring but open to new plugs. You extend by adding a device, not by rebuilding the strip.",
    explanation: [
      "Every edit to working code risks regressions. Extension points such as strategy objects, registries or subclass hooks let new cases plug in.",
      "Do not apply this to everything. Premature abstraction is worse than a clear switch; add the seam when the second variation appears.",
    ],
    example: ex(
      "Replace a growing switch",
      `// Before: every new customer type edits price()
function priceBefore(kind, total) {
  if (kind === "regular") return total;
  if (kind === "vip") return total * 0.9;
  return total;
}

// After: add a function, not an edit
const discountRules = {
  regular: (total) => total,
  vip: (total) => total * 0.9,
  employee: (total) => total * 0.8,
};

function price(kind, total) {
  const rule = discountRules[kind] ?? discountRules.regular;
  return rule(total);
}

price("employee", 100); // 80`,
      "A new discount is a new entry, not a modified branch"
    ),
    scenarios: [
      sc(
        "Payment methods",
        "New providers are added regularly.",
        "Each provider implements the same interface; checkout stays untouched."
      ),
      sc(
        "Export formats",
        "CSV today, PDF tomorrow.",
        "Register exporters behind one contract."
      ),
      sc(
        "Feature rules",
        "Pricing changes every quarter.",
        "Strategies or rule objects keep the core stable."
      ),
    ],
    keyPoints: [
      "Add behaviour by extending, not editing",
      "Use stable contracts and registries",
      "Do not abstract before the second variation",
    ],
    tip:
      "Mention the cost: OCP adds indirection. Apply it where change is actually expected.",
  },
  {
    topic: "Liskov Substitution Principle",
    prompt: "What does the Liskov Substitution Principle require of a subclass?",
    summary:
      "A subclass must be usable anywhere its parent is expected without breaking the parent's guarantees: same preconditions or weaker, same postconditions or stronger.",
    analogy:
      "Any standard plug must work in any standard socket. If one plug needs a different voltage, it is not really the same interface.",
    explanation: [
      "Substitution breaks when a subclass strengthens preconditions (rejects inputs the parent accepts), weakens postconditions, or violates an invariant.",
      "The classic square/rectangle violation: setting the width of a square also changes the height, surprising code written for rectangles.",
    ],
    example: ex(
      "The square problem",
      `class Rectangle {
  constructor(w, h) { this.w = w; this.h = h; }
  setWidth(w) { this.w = w; }
  setHeight(h) { this.h = h; }
  area() { return this.w * this.h; }
}

class Square extends Rectangle {
  setWidth(w) { this.w = w; this.h = w; }   // breaks expectations
  setHeight(h) { this.w = h; this.h = h; }
}

function resize(rect) {
  rect.setWidth(5);
  rect.setHeight(4);
  return rect.area();   // expects 20
}

resize(new Rectangle(1, 1)); // 20
resize(new Square(1));       // 16 — contract violated`,
      "A Square is not a behavioural Rectangle"
    ),
    scenarios: [
      sc(
        "Collection subtypes",
        "A read-only list extends a mutable one.",
        "Adding a subtype that throws on add() breaks callers."
      ),
      sc(
        "Plugin contracts",
        "A plugin promises to return a result.",
        "Returning null where a value is guaranteed breaks substitution."
      ),
      sc(
        "Test doubles",
        "A fake must behave like the real dependency.",
        "A fake that rejects valid input makes tests lie."
      ),
    ],
    keyPoints: [
      "Subtypes must honour the parent's contract",
      "Do not strengthen preconditions",
      "Do not weaken postconditions or invariants",
    ],
    tip:
      "Ask 'can I pass this subclass to every function that takes the parent?'. If not, the inheritance is wrong.",
  },
  {
    topic: "Interface Segregation Principle",
    prompt: "How does the Interface Segregation Principle improve design?",
    summary:
      "Clients should depend only on the methods they use, so large interfaces should be split into focused role contracts.",
    analogy:
      "A restaurant menu split into breakfast, lunch and drinks. You are not forced to read every section to order coffee.",
    explanation: [
      "Fat interfaces couple unrelated clients. A change to the fax method forces recompilation or retesting of code that only prints.",
      "Segregated interfaces also make fakes smaller and permissions clearer: a read-only client receives only the read contract.",
    ],
    example: ex(
      "Narrow, client-specific contracts",
      `class Printer {
  print() { throw new Error("implement print"); }
}

class Scanner {
  scan() { throw new Error("implement scan"); }
}

class Fax {
  fax() { throw new Error("implement fax"); }
}

class BasicPrinter extends Printer {
  print() { return "printing"; }
}

class OfficeScanner extends Scanner {
  scan() { return "scanning"; }
}

// A function that only prints depends only on Printer
function printAll(printer, docs) {
  return docs.map(() => printer.print());
}

printAll(new BasicPrinter(), ["a", "b"]); // ["printing", "printing"]`,
      "BasicPrinter is not forced to implement scan or fax"
    ),
    scenarios: [
      sc(
        "Role-based APIs",
        "An admin UI and a public UI hit the same service.",
        "Expose separate read and admin contracts so the public one cannot mutate."
      ),
      sc(
        "Device drivers",
        "Some devices support a subset of features.",
        "Capabilities become separate interfaces."
      ),
      sc(
        "Testing",
        "A fake must satisfy a port.",
        "Small ports mean a five-line fake instead of a stub with ten no-ops."
      ),
    ],
    keyPoints: [
      "No client depends on unused methods",
      "Split by role",
      "Smaller contracts are easier to fake",
    ],
    tip:
      "Look for implementations that throw 'not supported'. That is a fat interface waiting to be split.",
  },
  {
    topic: "Dependency Inversion Principle",
    prompt: "What does the Dependency Inversion Principle invert?",
    summary:
      "High-level policy should depend on abstractions, and low-level details should implement those abstractions — the dependency arrow points toward the policy.",
    analogy:
      "A wall socket defines a standard; appliances adapt to it. The house does not get rewired for every new device.",
    explanation: [
      "Business rules should not import a database driver. Define a port (interface) owned by the policy, and let infrastructure implement it.",
      "This is what makes swapping Postgres for an in-memory store, or a real mailer for a fake, a wiring change rather than a rewrite.",
    ],
    example: ex(
      "Define the port in the policy layer",
      `// The policy owns the contract
class Notifier {
  send(message) {
    throw new Error("implement send");
  }
}

class EmailNotifier extends Notifier {
  send(message) { return "email:" + message; }
}

class NotificationService {
  constructor(notifier) {     // depends on the abstraction
    this.notifier = notifier;
  }

  welcome(user) {
    return this.notifier.send("welcome " + user);
  }
}

new NotificationService(new EmailNotifier()).welcome("Ada");
// "email:welcome Ada"`,
      "The service never imports a concrete transport"
    ),
    scenarios: [
      sc(
        "Database adapters",
        "Tests should not need a real database.",
        "The repository interface lives with the domain; Postgres implements it."
      ),
      sc(
        "Third-party services",
        "A vendor SDK may change or fail.",
        "Wrap it behind a port you own."
      ),
      sc(
        "Layered architecture",
        "Domain logic must stay independent.",
        "Dependencies point inward, not outward."
      ),
    ],
    keyPoints: [
      "Policy depends on abstractions",
      "Details implement contracts they do not own",
      "Wiring stays at the edge",
    ],
    tip:
      "Draw the arrow. If your domain imports infrastructure, the dependency has not been inverted.",
    diagram: flow("Dependency inversion", [
      ["Policy", "Business rules define a port."],
      ["Port", "An interface the policy owns."],
      ["Adapter", "Infrastructure implements the port."],
      ["Wiring", "The composition root connects them."],
      ["Result", "Policy has no import from infrastructure."],
    ]),
  },
];

export default lessons;
