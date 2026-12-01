import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Basic types",
    prompt:
      "What are the basic TypeScript types, and how do any, unknown and never differ?",
    summary:
      "TypeScript adds static types on top of JavaScript; any disables checking, unknown requires narrowing, and never describes a value that cannot exist.",
    analogy:
      "any is a wildcard key that opens every door. unknown is a sealed parcel — inspect it before use. never is a door that does not exist.",
    explanation: [
      "Primitive annotations are boolean, number, string, bigint, symbol, null and undefined. Arrays can be `T[]` or `Array<T>`, and tuples fix positions and lengths.",
      "unknown is the safe top type: assign anything to it, but narrow before use. never is the bottom type: a function that always throws or an impossible branch.",
    ],
    example: ex(
      "Primitive, tuple and unknown",
      `let isReady: boolean = false;
let count: number = 3;
let name: string = "Ada";

const point: [number, number] = [10, 20];

function parse(input: unknown): string {
  if (typeof input !== "string") {
    throw new TypeError("expected a string");
  }
  return input.trim();          // narrowed to string
}

function fail(message: string): never {
  throw new Error(message);
}`,
      "unknown forces a check before use; never marks an unreachable return"
    ),
    scenarios: [
      sc(
        "Parsing API input",
        "A JSON body arrives with an unknown shape.",
        "Type it as unknown and validate, instead of trusting any and crashing later."
      ),
      sc(
        "Coordinates",
        "A value is always exactly two numbers.",
        "A tuple expresses the invariant and lets destructuring keep types."
      ),
      sc(
        "Exhaustive checks",
        "A switch handles every variant.",
        "Assigning the remaining value to never makes a missed case a compile error."
      ),
    ],
    keyPoints: [
      "unknown is safe; any removes all checking",
      "never means impossible, not null",
      "Tuples encode fixed position and length",
    ],
    tip:
      "Say unknown is the correct type for untrusted input and any is an escape hatch to remove from review.",
  },
  {
    topic: "Type inference",
    prompt:
      "How does TypeScript infer types, and when should you annotate explicitly?",
    summary:
      "TypeScript infers from initialisers, returns and context; annotate public boundaries and leave obvious locals inferred.",
    analogy:
      "Inference is a good assistant filling in the obvious form fields. You still fill in the fields that matter to others.",
    explanation: [
      "Local variables infer from their initial value. Function return types infer from the body, which can accidentally widen or leak implementation details.",
      "Annotate exported functions, public class members and empty containers such as `const items: string[] = []`. Let the compiler infer the rest to avoid redundant noise.",
    ],
    example: ex(
      "Inference plus intentional annotations",
      `const count = 3;                    // number
const names = ["ada", "grace"];     // string[]

const empty: string[] = [];         // annotation needed

export function total(values: number[]): number {
  return values.reduce((sum, n) => sum + n, 0);
}

// contextual typing: item is a string
names.forEach((item) => console.log(item.toUpperCase()));
`,
      "Inferred locals stay concise; exported signatures stay explicit"
    ),
    scenarios: [
      sc(
        "Library APIs",
        "Consumers depend on a function's return type.",
        "Annotate the return so an internal refactor cannot silently change the public contract."
      ),
      sc(
        "Empty state",
        "An empty array is later filled with numbers.",
        "Without an annotation it infers never[] and rejects pushes."
      ),
      sc(
        "Callbacks",
        "Array method parameters look untyped.",
        "Contextual typing supplies the element type from the array."
      ),
    ],
    keyPoints: [
      "Inference fills obvious types from context",
      "Explicit types protect public boundaries",
      "Empty containers need annotations",
    ],
    tip:
      "The senior answer is about boundaries: annotate what others consume, infer what is local and obvious.",
  },
  {
    topic: "Interfaces",
    prompt:
      "What is an interface, and how does it support structural typing and declaration merging?",
    summary:
      "An interface names an object shape; TypeScript checks compatibility structurally, so any value with matching members satisfies it.",
    analogy:
      "An interface is a job description, not a passport. Anyone who can do the listed work qualifies, regardless of where they were hired.",
    explanation: [
      "Interfaces can extend multiple others, describe methods, index signatures and call signatures. They can also be implemented by classes.",
      "Declaration merging lets separate declarations of the same interface combine, which is useful for augmenting library types. Type aliases cannot merge.",
    ],
    example: ex(
      "Extending and implementing",
      `interface Timestamped {
  createdAt: Date;
}

interface User extends Timestamped {
  id: number;
  name: string;
  email?: string;
}

class Account implements User {
  id = 1;
  name = "Ada";
  createdAt = new Date();
}

function label(user: User) {
  return user.email ?? user.name;
}`,
      "Any object with the required members satisfies User"
    ),
    scenarios: [
      sc(
        "API contracts",
        "Frontend and backend share a response shape.",
        "An interface documents the contract and both sides compile against it."
      ),
      sc(
        "Library augmentation",
        "A third-party module needs an extra property on its types.",
        "Declaration merging extends the existing interface without forking the package."
      ),
      sc(
        "Test doubles",
        "A fake needs to satisfy the same collaborators.",
        "Structural typing accepts any object shape that matches, so fakes stay small."
      ),
    ],
    keyPoints: [
      "Interfaces are open to declaration merging",
      "They can extend multiple interfaces",
      "Compatibility is structural, not nominal",
    ],
    tip:
      "Use interface for extensible object contracts and type for unions or computed types. Then explain structural typing.",
  },
  {
    topic: "Type aliases",
    prompt:
      "Compare type aliases and interfaces, and when do you choose each?",
    summary:
      "A type alias names any type, including unions and tuples; an interface only describes object shapes and can merge.",
    analogy:
      "A type alias is a nickname for anything — a shape, a union, a function. An interface is specifically a role description for objects.",
    explanation: [
      "Aliases are ideal for unions, intersections, mapped types and primitive wrappers. They cannot be reopened or merged.",
      "For object shapes, either works; pick a convention. Interfaces give clearer errors and merging; aliases compose better with unions and utility types.",
    ],
    example: ex(
      "Where aliases are the only option",
      `type UserId = number;
type Status = "idle" | "loading" | "error";
type Handler = (event: Event) => void;
type User = { id: UserId; name: string };
type Result = User | { error: string };

interface Named { name: string }
interface Aged { age: number }
type Person = Named & Aged;
`,
      "Unions, intersections and function types need aliases"
    ),
    scenarios: [
      sc(
        "State machines",
        "A status can only be one of a few strings.",
        "A string-literal union alias prevents typos across the app."
      ),
      sc(
        "Domain ids",
        "Ids are numbers but must not be mixed with arbitrary numbers.",
        "A branded alias documents intent, though TypeScript needs a brand to enforce it."
      ),
      sc(
        "Composition",
        "A type combines two existing shapes.",
        "An intersection alias composes them without creating a hierarchy."
      ),
    ],
    keyPoints: [
      "Aliases name any type; interfaces only object shapes",
      "Aliases cannot declaration-merge",
      "Unions and intersections require aliases",
    ],
    tip:
      "Do not turn this into a religious debate. State the capability difference and follow the codebase convention.",
  },
  {
    topic: "Union and intersection types",
    prompt:
      "How do union and intersection types differ, and how do you narrow a union?",
    summary:
      "A union means one of several types; an intersection means all of them combined, producing a value with every member.",
    analogy:
      "A union is a menu where you pick one dish. An intersection is a combo where you get all of them on one plate.",
    explanation: [
      "Union members must be narrowed before using type-specific members. Intersections combine shapes, which is common for mixins and composed contracts.",
      "A confusing case: an intersection of conflicting primitive literals such as `\"a\" & \"b\"` reduces to never. Intersections do not mean 'either'.",
    ],
    example: ex(
      "Narrowing a union",
      `type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rect"; width: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle": return Math.PI * shape.radius ** 2;
    case "rect": return shape.width * shape.height;
  }
}

type Auditable = { createdAt: Date };
type User = { id: number; name: string } & Auditable;`,
      "Shape is narrowed by kind; User has all three members"
    ),
    scenarios: [
      sc(
        "API results",
        "A call returns either data or an error.",
        "A union forces every consumer to handle both branches."
      ),
      sc(
        "Mixins",
        "An object needs fields from several capabilities.",
        "An intersection composes the contracts into one complete shape."
      ),
      sc(
        "Configuration",
        "A value may be a string or a number.",
        "Narrow with typeof before calling type-specific methods."
      ),
    ],
    keyPoints: [
      "Union = one of; intersection = all of",
      "Narrow unions before member access",
      "Conflicting intersections collapse to never",
    ],
    tip:
      "Use the menu vs combo analogy, then show narrowing with a discriminant. Intersections are the one people reverse.",
  },
  {
    topic: "Generics",
    prompt:
      "What problem do generics solve, and how do you write a reusable generic function?",
    summary:
      "Generics let one implementation work across many types while preserving the relationship between inputs and outputs.",
    analogy:
      "A generic is a shipping box whose label is written at packing time. The box works for any item, and the label still says what is inside.",
    explanation: [
      "Instead of any, a type parameter keeps information: `first<T>(items: T[]): T` returns the same element type. Inference usually supplies T at the call site.",
      "Generics are erased at runtime. They are a compile-time contract only, which is why runtime checks are still required for untrusted input.",
    ],
    example: ex(
      "Preserving the element type",
      `function first<T>(items: T[]): T | undefined {
  return items[0];
}

const n = first([10, 20]);        // number | undefined
const s = first(["a", "b"]);      // string | undefined

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  return (await response.json()) as T;
}

// caller decides the expected shape
const user = await getJson<{ id: number; name: string }>("/api/me");
`,
      "n and s keep their element types; getJson only asserts the shape"
    ),
    scenarios: [
      sc(
        "Collections",
        "A helper must work for numbers, strings and domain objects.",
        "A generic preserves the element type without duplicating the function."
      ),
      sc(
        "API clients",
        "Endpoints return different payload shapes.",
        "A generic request helper keeps typing at the call site while sharing transport logic."
      ),
      sc(
        "React hooks",
        "A hook stores a list of any entity.",
        "A type parameter keeps setState and returned values typed to that entity."
      ),
    ],
    keyPoints: [
      "Generics preserve type relationships that any destroys",
      "Inference usually supplies the type argument",
      "Types are erased at runtime",
    ],
    tip:
      "The key benefit is relationships, not reuse. `first<T>` ties the input and output in a way any cannot.",
  },
  {
    topic: "Generic constraints",
    prompt:
      "How do constraints such as extends and keyof make generics safer?",
    summary:
      "A constraint limits which types can be passed to a generic, so the body can rely on specific members.",
    analogy:
      "A key card only opens doors with the right reader. The constraint is the reader requirement, not the door itself.",
    explanation: [
      "`T extends { id: number }` allows access to `.id` and rejects unrelated types. `keyof T` creates a union of property names, which enables safe lookup helpers.",
      "Constraints also improve inference and error messages. Without them, the compiler often reports the error deep inside the generic body.",
    ],
    example: ex(
      "keyof and a required shape",
      `function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

const users = [
  { id: 1, name: "Ada" },
  { id: 2, name: "Grace" },
];

const names = pluck(users, "name");   // string[]
const ids = pluck(users, "id");       // number[]
// pluck(users, "age");               // compile error

function save<T extends { id: number }>(entity: T): T {
  console.log(entity.id);
  return entity;
}`,
      "The return type changes with the key, and invalid keys are rejected"
    ),
    scenarios: [
      sc(
        "Table columns",
        "A data table needs to read different fields safely.",
        "keyof ties the column name to the row type and returns the right value type."
      ),
      sc(
        "Repositories",
        "Every entity has an id and a save method.",
        "A base constraint lets one repository work for any entity with an id."
      ),
      sc(
        "Configuration helpers",
        "A helper reads a nested path from settings.",
        "Recursive constraints keep paths valid and autocomplete usable."
      ),
    ],
    keyPoints: [
      "extends limits the generic to compatible shapes",
      "keyof produces a union of property names",
      "T[K] is an indexed access type tied to the key",
    ],
    tip:
      "Show that the return type of pluck changes with the key. That demonstrates real type-level reasoning.",
  },
  {
    topic: "Utility types",
    prompt:
      "Explain Partial, Required, Pick, Omit, Record and ReturnType.",
    summary:
      "Utility types transform existing types, avoiding duplicate interfaces for variants such as drafts, updates and public views.",
    analogy:
      "Utility types are templates applied to a document: make all fields optional, keep only these pages, or rename the whole collection.",
    explanation: [
      "Partial<T> makes members optional, Required<T> removes optionality, Pick and Omit select fields. Record<K, V> builds an object map with constrained keys.",
      "ReturnType, Parameters and Awaited extract types from functions and promises. Derive from a single source of truth instead of redeclaring shapes.",
    ],
    example: ex(
      "Deriving variants from one source",
      `interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
}

type UserDraft = Partial<User>;
type PublicUser = Omit<User, "passwordHash">;
type Credentials = Pick<User, "email" | "passwordHash">;
type UsersById = Record<number, User>;
type UpdateInput = Required<Pick<User, "id">> & Partial<Omit<User, "id">>;

async function load(): Promise<PublicUser> {
  return fetch("/me").then((r) => r.json());
}

type LoadedUser = Awaited<ReturnType<typeof load>>;
`,
      "PublicUser automatically follows changes to User"
    ),
    scenarios: [
      sc(
        "Create and update payloads",
        "A create request needs all fields; an update needs an id and any subset.",
        "Compose Partial, Required and Pick from the entity instead of writing a second interface."
      ),
      sc(
        "Public views",
        "A user record contains a password hash that must never leave the server.",
        "Omit the secret at the type level so accidental exposure fails to compile."
      ),
      sc(
        "Lookup tables",
        "A map is keyed by a small union of statuses.",
        "Record<Status, Config> forces every status to have an entry."
      ),
    ],
    keyPoints: [
      "Derive variants from one source type",
      "Omit protects fields that must not cross a boundary",
      "ReturnType and Awaited extract types instead of duplicating them",
    ],
    tip:
      "The best answer is about a single source of truth: utility types keep variants in sync automatically.",
  },
  {
    topic: "Conditional types",
    prompt:
      "How do conditional types work, and when are they distributed over unions?",
    summary:
      "A conditional type chooses between two types with `A extends B ? X : Y`; naked type parameters distribute over unions.",
    analogy:
      "A conditional type is an if-statement that runs at compile time, choosing the shape of the result.",
    explanation: [
      "Conditional types filter and transform types. `T extends U ? X : Y` is distributive when T is a bare type parameter, which is how filtering works.",
      "Wrap the parameter in a tuple to prevent distribution: `[T] extends [U]`. The infer keyword captures part of a type for reuse.",
    ],
    example: ex(
      "Filtering a union of types",
      `type ToArray<T> = T extends unknown ? T[] : never;

type A = ToArray<string | number>;  // string[] | number[]

type NonNull<T> = T extends null | undefined ? never : T;
type Clean = NonNull<string | null | undefined>; // string

type ElementType<T> = T extends (infer U)[] ? U : never;
type E = ElementType<number[]>;    // number
`,
      "Distributive conditional types act on each union member separately"
    ),
    scenarios: [
      sc(
        "API unwrapping",
        "A response type is a promise or a plain value.",
        "A conditional type extracts the resolved shape without runtime code."
      ),
      sc(
        "Filtering unions",
        "Only non-null variants should reach a component.",
        "A distributive conditional removes null and undefined from the union."
      ),
      sc(
        "Library authoring",
        "A helper must accept arrays and produce an element type.",
        "infer captures the element type so callers get precise results."
      ),
    ],
    keyPoints: [
      "Conditional types are compile-time if-else",
      "Naked type parameters distribute over unions",
      "infer captures a type within a pattern",
    ],
    tip:
      "Mention the distribution rule and the tuple bracket trick. That is the depth interviewers probe.",
  },
  {
    topic: "Mapped types",
    prompt:
      "What is a mapped type, and how do key remapping and modifiers work?",
    summary:
      "A mapped type builds a new object type by iterating keys, optionally changing optionality, readonly and names.",
    analogy:
      "A mapped type is a spreadsheet formula applied down a column: every key gets the same transformation.",
    explanation: [
      "`{ [K in keyof T]: ... }` iterates the keys of T. `+?` and `-?` add or remove optionality; `readonly` and `-readonly` do the same for mutability.",
      "`as` remaps keys and can filter with never. This is how libraries build getters, event maps and validated forms from a single model.",
    ],
    example: ex(
      "Getters and a frozen view",
      `interface User {
  id: number;
  name: string;
}

type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K];
};

type UserGetters = Getters<User>;
// { getId: () => number; getName: () => string }

type ReadonlyUser = {
  readonly [K in keyof User]: User[K];
};

type Optional<T> = { [K in keyof T]?: T[K] };
`,
      "UserGetters is generated from User and stays in sync"
    ),
    scenarios: [
      sc(
        "Form libraries",
        "A form state must mirror the model with optional fields.",
        "A mapped type derives form state from the entity type instead of duplicating it."
      ),
      sc(
        "Event modules",
        "Each event name needs a handler signature.",
        "Key remapping generates onX names with the right payload types."
      ),
      sc(
        "Immutable views",
        "A public object must not be mutated by consumers.",
        "A readonly mapped type makes mutation a compile error."
      ),
    ],
    keyPoints: [
      "Mapped types iterate keyof T",
      "Modifiers add or remove optional and readonly",
      "as remaps or filters keys",
    ],
    tip:
      "Show key remapping with Capitalize. It is the feature that makes mapped types feel powerful rather than academic.",
  },
  {
    topic: "Type guards",
    prompt:
      "What is a type guard, and how do user-defined guards work?",
    summary:
      "A type guard narrows a union inside a branch; user-defined guards return a type predicate such as `value is User`.",
    analogy:
      "A type guard is a bouncer checking IDs. After the check, everyone inside is known to be an adult.",
    explanation: [
      "typeof, instanceof, `in` and literal equality narrow built-in shapes. Custom guards handle domain objects where runtime validation is required.",
      "A guard's logic must actually be correct — the predicate is an assertion to the compiler, not something it verifies. Validate thoroughly or reuse a schema library.",
    ],
    example: ex(
      "A reusable guard for API data",
      `interface User {
  id: number;
  name: string;
}

function isUser(value: unknown): value is User {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as User).id === "number" &&
    typeof (value as User).name === "string"
  );
}

function greet(value: unknown) {
  if (isUser(value)) {
    return "Hello " + value.name;   // narrowed to User
  }
  return "Hello stranger";
}`,
      "After isUser, value.name is safe to access"
    ),
    scenarios: [
      sc(
        "Parsing storage",
        "A value comes back from localStorage as unknown JSON.",
        "A guard validates the shape before any domain code sees it."
      ),
      sc(
        "Error handling",
        "A catch variable is unknown under strict mode.",
        "Use instanceof Error to narrow before reading message or stack."
      ),
      sc(
        "Testing doubles",
        "A union may hold a real client or a fake.",
        "A guard with a marker property narrows to the fake for assertions."
      ),
    ],
    keyPoints: [
      "Guards narrow types inside a branch",
      "`value is T` is a claim the compiler trusts",
      "Validate every field the guard promises",
    ],
    tip:
      "Stress that a type predicate is not validation. If the body lies, runtime failures return.",
  },
  {
    topic: "Discriminated unions",
    prompt:
      "What is a discriminated union, and why is it the safest way to model variants?",
    summary:
      "A discriminated union is a union of object types sharing a literal tag, so a switch on the tag narrows to exactly one variant.",
    analogy:
      "A discriminated union is a set of labelled boxes. The label tells you what is inside, and you cannot open the wrong one by accident.",
    explanation: [
      "Each variant has a unique literal property such as kind or status. Checking that property narrows the whole object, including nested fields.",
      "With exhaustive checks, adding a new variant becomes a compile error at every switch that forgot it. This is far safer than optional fields that permit impossible combinations.",
    ],
    example: ex(
      "Result type with exhaustive handling",
      `type Result =
  | { status: "loading" }
  | { status: "success"; data: User }
  | { status: "error"; message: string };

function render(result: Result): string {
  switch (result.status) {
    case "loading": return "Loading...";
    case "success": return result.data.name;
    case "error": return "Error: " + result.message;
    default: {
      const never: never = result;
      return never;
    }
  }
}
`,
      "Adding a new status breaks compilation until every switch handles it"
    ),
    scenarios: [
      sc(
        "Request state",
        "A component uses loading, data and error flags that can all be set.",
        "A tagged union makes the three states mutually exclusive."
      ),
      sc(
        "Domain events",
        "Payments emit created, captured and refunded events.",
        "Each event carries only its own fields; handlers narrow by type."
      ),
      sc(
        "AST nodes",
        "A parser produces different node shapes.",
        "A discriminant lets the visitor exhaustively handle every node."
      ),
    ],
    keyPoints: [
      "A shared literal tag narrows the entire object",
      "Optional fields allow impossible states; variants do not",
      "The never check catches missing cases",
    ],
    tip:
      "Say the real benefit: impossible states become unrepresentable. Then show the never default.",
    diagram: flow("Narrowing by tag", [
      ["Union of variants", "Each object has a distinct literal status."],
      ["Switch on status", "The compiler narrows to one member."],
      ["Access fields", "Only fields of that variant are available."],
      ["Default to never", "A missed variant becomes a compile error."],
    ]),
  },
  {
    topic: "Enums",
    prompt:
      "Compare numeric, string and const enums, and when to prefer a union type.",
    summary:
      "Enums create named constant sets; string enums read well in logs, const enums inline, and literal unions are often the simplest alternative.",
    analogy:
      "An enum is a printed list of allowed codes on a wall. A union is the same list written directly on the form.",
    explanation: [
      "Numeric enums auto-increment and allow reverse mapping, which can hide unexpected values. String enums are explicit and readable but need a value per member.",
      "const enums disappear at compile time but break isolatedModules and declaration emitting. A string-literal union provides the same safety with plain JavaScript output.",
    ],
    example: ex(
      "Enum vs literal union",
      `enum OrderStatus {
  New = "new",
  Paid = "paid",
  Shipped = "shipped",
}

type OrderState = "new" | "paid" | "shipped";

function label(status: OrderStatus): string {
  return status === OrderStatus.Paid ? "Paid" : "Other";
}

// The union version needs no runtime object
function next(state: OrderState): OrderState {
  return state === "new" ? "paid" : "shipped";
}`,
      'String enums log as "paid"; literal unions emit no runtime code'
    ),
    scenarios: [
      sc(
        "Database values",
        "Statuses are stored as strings in the database.",
        "A string enum or literal union keeps code and storage values aligned."
      ),
      sc(
        "Public APIs",
        "Consumers need a stable set of allowed values.",
        "A literal union is the least surprising and needs no enum import."
      ),
      sc(
        "Large switch tables",
        "Many modules reference the same constant set.",
        "A const enum can inline values, but check the build tool's isolatedModules support."
      ),
    ],
    keyPoints: [
      "String enums are readable; numeric enums can reverse-map",
      "const enums are removed at compile time",
      "Literal unions are often simpler and fully erasable",
    ],
    tip:
      "Do not say enums are always better. Say literal unions are the safer default unless you need a member object.",
  },
  {
    topic: "Decorators fundamentals",
    prompt:
      "What are decorators, and what can class, method and property decorators do?",
    summary:
      "Decorators are functions applied to declarations at definition time, used for metadata, registration and cross-cutting behaviour.",
    analogy:
      "A decorator is a sticker added to a file folder when it is created. It can add a label or change how the folder is filed.",
    explanation: [
      "TypeScript supports legacy decorators and the standard stage-3 form depending on configuration. The signature receives the target and, for methods, the property key and descriptor.",
      "Frameworks use decorators for dependency injection, routing and validation. They should stay declarative; heavy runtime logic in a decorator is hard to debug.",
    ],
    example: ex(
      "A method decorator that logs calls",
      `function logged(
  target: unknown,
  key: string,
  descriptor: PropertyDescriptor
) {
  const original = descriptor.value;

  descriptor.value = function (...args: unknown[]) {
    console.log("call", key, args);
    return original.apply(this, args);
  };

  return descriptor;
}

class OrderService {
  @logged
  place(orderId: string) {
    return { id: orderId, status: "placed" };
  }
}`,
      'call place ["A-100"]'
    ),
    scenarios: [
      sc(
        "Web frameworks",
        "Routes map methods and paths to handlers.",
        "Decorators register metadata that the framework reads at startup."
      ),
      sc(
        "Validation",
        "Request models need field rules.",
        "Property decorators attach constraints that a validator reads at runtime."
      ),
      sc(
        "Dependency injection",
        "Services declare their dependencies.",
        "Constructor metadata lets the container resolve and construct the graph."
      ),
    ],
    keyPoints: [
      "Decorators run when the declaration is defined",
      "They can wrap methods, add metadata or register classes",
      "Configuration differs between legacy and standard decorators",
    ],
    tip:
      "Mention that decorators are runtime code and affect startup cost. Then note the tsconfig setting, because behaviour changes.",
  },
  {
    topic: "Declaration files",
    prompt:
      "What is a .d.ts file, and how do you type untyped JavaScript?",
    summary:
      "A declaration file describes types for JavaScript without emitting code, letting TypeScript check imports from packages or global scripts.",
    analogy:
      "A declaration file is a user manual for code you cannot edit. It tells the compiler how the machine behaves.",
    explanation: [
      "Declarations use `declare` for values, modules and globals. `export =` and `export as namespace` cover older CommonJS and UMD libraries.",
      "Prefer installing @types packages. Write a local .d.ts when a package has none, and keep it minimal — it is a contract, not a place for logic.",
    ],
    example: ex(
      "A minimal module declaration",
      `// types/legacy-chart.d.ts
declare module "legacy-chart" {
  export interface Options {
    width: number;
    height: number;
    color?: string;
  }

  export function render(el: HTMLElement, options: Options): void;
  export default render;
}

// global augmentation
declare global {
  interface Window {
    __APP_VERSION__: string;
  }
}

export {};`,
      "import { render } from \"legacy-chart\" is now type-checked"
    ),
    scenarios: [
      sc(
        "Untyped dependency",
        "A chart library ships only JavaScript.",
        "A small declaration file provides types without forking the package."
      ),
      sc(
        "Environment globals",
        "Code injects a version string at build time.",
        "Augment Window in a .d.ts so every module sees the property."
      ),
      sc(
        "Migration",
        "A legacy codebase is converted file by file.",
        "allowJs and checkJs with declarations let typed and untyped code coexist."
      ),
    ],
    keyPoints: [
      "Declaration files describe types and emit no JavaScript",
      "Prefer @types packages over hand-written declarations",
      "Global augmentation needs export {} to stay a module",
    ],
    tip:
      "Mention skipLibCheck and that a wrong declaration is worse than none, because it lies to every consumer.",
  },
  {
    topic: "Strict mode",
    prompt:
      "What does strict mode enable, and why does it matter for production code?",
    summary:
      "strict turns on a group of checks — strictNullChecks, noImplicitAny and others — that catch entire classes of bugs at compile time.",
    analogy:
      "Strict mode is a stricter building inspection. More work up front, far fewer surprises when the building is occupied.",
    explanation: [
      "strictNullChecks makes null and undefined distinct types, forcing explicit handling. noImplicitAny stops silent any leaks and keeps inference honest.",
      "Additional flags such as noUncheckedIndexedAccess and exactOptionalPropertyTypes go beyond strict and catch array access and optional-property edge cases.",
    ],
    example: ex(
      "What strict catches",
      `// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}

// with strictNullChecks
function findUser(id: number): User | undefined {
  return db.get(id);
}

const user = findUser(1);
// console.log(user.name);   // error: possibly undefined
if (user) console.log(user.name);
`,
      "The compiler forces the undefined check before the property access"
    ),
    scenarios: [
      sc(
        "Legacy migration",
        "A large JS codebase cannot flip every flag at once.",
        "Enable strict per folder or per file and ratchet up with a lint rule."
      ),
      sc(
        "API boundaries",
        "A response field may be absent.",
        "strictNullChecks forces the absence to be modelled and handled."
      ),
      sc(
        "Library types",
        "A dependency's types fail under strict.",
        "Upgrade or patch the types; do not disable strict globally to hide one package."
      ),
    ],
    keyPoints: [
      "strict is a bundle of checks, not one flag",
      "strictNullChecks removes a huge class of runtime crashes",
      "Ratchet strictness rather than turning it off",
    ],
    tip:
      "Name two specific checks and the bugs they prevent. 'Strict mode is good' is not an answer.",
  },
  {
    topic: "TypeScript with Express",
    prompt:
      "How do you type an Express application cleanly across handlers, middleware and request bodies?",
    summary:
      "Type Express generics per route, extend the Request type for auth context, and centralise error handling with a typed middleware.",
    analogy:
      "Express is a pipeline of untyped pipes. Types are labels on each joint so you know what flows through.",
    explanation: [
      "Route generics are `Request<Params, ResBody, ReqBody, Query>`. Middleware that adds fields should augment the Request interface rather than casting in every handler.",
      "Handlers should be thin: validate the body, call a typed service, return a typed response. A central error handler maps known error classes to status codes.",
    ],
    example: ex(
      "Typed route and error middleware",
      `import { Router, type Request, type Response, type NextFunction } from "express";

interface CreateUserBody { name: string; email: string }
interface UserResponse { id: number; name: string }

const router = Router();

router.post(
  "/users",
  async (
    req: Request<{}, UserResponse, CreateUserBody>,
    res: Response<UserResponse>
  ) => {
    const user = await createUser(req.body);
    res.status(201).json(user);
  }
);

router.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const status = err instanceof HttpError ? err.status : 500;
  res.status(status).json({ error: "request failed" });
});`,
      "req.body is typed, the response is checked, and errors map centrally"
    ),
    scenarios: [
      sc(
        "Auth middleware",
        "A handler needs req.user after authentication.",
        "Augment Request with a user field once; handlers get it without casts."
      ),
      sc(
        "Validation",
        "Request bodies arrive as any.",
        "Validate with a schema and narrow to the body type before calling services."
      ),
      sc(
        "Error shape",
        "Handlers return different error payloads.",
        "A typed error class plus one middleware keeps every response consistent."
      ),
    ],
    keyPoints: [
      "Express request generics type params, body, response and query",
      "Augment Request for middleware-provided fields",
      "Validate at the boundary; types do not check runtime data",
    ],
    tip:
      "Mention that req.body is not validated by its type. That distinction separates TypeScript users from TypeScript believers.",
  },
  {
    topic: "TypeScript with React",
    prompt:
      "How do you type props, state, events and refs in React with TypeScript?",
    summary:
      "Type component props explicitly, use generics for reusable components, and type events and refs with React's built-in types.",
    analogy:
      "Props are a component's API. Types are the documentation the compiler enforces at every call site.",
    explanation: [
      "Function components take a props type; children can use ReactNode. Discriminated union props are excellent for components that behave differently by variant.",
      "Events use `React.ChangeEvent<HTMLInputElement>` and similar types. Refs use `useRef<HTMLDivElement>(null)`, with a null check before DOM access.",
    ],
    example: ex(
      "Typed props and events",
      `interface ButtonProps {
  label: string;
  variant?: "primary" | "ghost";
  onClick: (id: number) => void;
}

export function ActionButton({ label, variant = "primary", onClick }: ButtonProps) {
  return (
    <button className={variant} onClick={() => onClick(1)}>
      {label}
    </button>
  );
}

function Search() {
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  return (
    <input
      ref={inputRef}
      value={query}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
    />
  );
}`,
      "Invalid variants and wrong event shapes fail at compile time"
    ),
    scenarios: [
      sc(
        "Design system",
        "Buttons have a fixed set of variants.",
        "A literal union makes an unknown variant a compile error."
      ),
      sc(
        "Generic lists",
        "A list component renders any entity.",
        "A generic component keeps item and renderItem types linked."
      ),
      sc(
        "Forms",
        "Input handlers access value and files.",
        "Typed ChangeEvent gives the right element shape without casts."
      ),
    ],
    keyPoints: [
      "Type props; use ReactNode for children",
      "Generics keep reusable components type-safe",
      "Use React's event and ref types rather than any",
    ],
    tip:
      "Mention discriminated props for mutually exclusive behavior. It is the React equivalent of the tagged union answer.",
  },
  {
    topic: "Type-safe API responses",
    prompt:
      "How do you keep API response types accurate between server and client?",
    summary:
      "Define one shared contract, derive client and server types from it, and validate runtime data at the boundary.",
    analogy:
      "A contract signed by both sides. If the server changes a clause, the client cannot silently keep using the old one.",
    explanation: [
      "Share a schema or type package, or generate types from an OpenAPI spec. Hand-written duplicates drift the first time a field is renamed.",
      "Types vanish at runtime. A response typed as User may still be an error object, so parse and validate before trusting it.",
    ],
    example: ex(
      "Shared schema as the source of truth",
      `// contract.ts
import { z } from "zod";

export const UserSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
});

export type User = z.infer<typeof UserSchema>;

// client.ts
async function getUser(id: number): Promise<User> {
  const response = await fetch("/api/users/" + id);
  if (!response.ok) throw new Error("HTTP " + response.status);
  return UserSchema.parse(await response.json());   // runtime check
}`,
      "User is inferred from the schema, so type and validation cannot drift"
    ),
    scenarios: [
      sc(
        "Monorepo",
        "Frontend and backend live in one repository.",
        "A shared contract package gives both sides one import and one change."
      ),
      sc(
        "Third-party API",
        "An external service can change without notice.",
        "Validate responses and fail loudly instead of crashing deep in rendering."
      ),
      sc(
        "Versioning",
        "A field is renamed between API versions.",
        "Generated or shared types surface the break at compile time, not in production."
      ),
    ],
    keyPoints: [
      "One contract, inferred types on both sides",
      "Types do not validate runtime data",
      "Validation failures should be explicit and observable",
    ],
    tip:
      "The answer is schema-first plus validation at the boundary. Say both, because either alone is incomplete.",
    diagram: flow("Keeping types honest", [
      ["Define schema", "One source of truth for the payload."],
      ["Infer types", "Server and client import the same contract."],
      ["Validate response", "Parse runtime data before trusting it."],
      ["Fail visibly", "A mismatch becomes a clear error, not a crash."],
    ]),
  },
  {
    topic: "Runtime validation vs compile-time typing",
    prompt:
      "Why are TypeScript types not enough at runtime, and how do you validate external data?",
    summary:
      "Types are erased during compilation, so every boundary with untrusted data needs runtime validation.",
    analogy:
      "A type is a label on a parcel. It says what should be inside, but someone still has to open the box and check.",
    explanation: [
      "JSON parsing returns any, casts assert without checking, and network or database data can violate the contract. A cast only silences the compiler.",
      "Validate at boundaries with a schema library or hand-written guards, then pass the validated type inward. Inside the boundary, trust the type.",
    ],
    example: ex(
      "Validation at the edge",
      `const UserSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
});

type User = z.infer<typeof UserSchema>;

function handle(body: unknown): User {
  const result = UserSchema.safeParse(body);

  if (!result.success) {
    throw new ValidationError(result.error.issues);
  }

  return result.data;   // now safe to use as User
}`,
      "Invalid JSON is rejected at the edge, not deep in the domain"
    ),
    scenarios: [
      sc(
        "Webhooks",
        "A payment provider posts a JSON payload.",
        "Verify the signature and validate the schema before processing the event."
      ),
      sc(
        "Environment variables",
        "A missing variable becomes undefined at runtime.",
        "Parse process.env once at startup and fail fast with a readable error."
      ),
      sc(
        "Database rows",
        "An old migration left nulls in a non-null field.",
        "Validate rows read from external systems, especially during migrations."
      ),
    ],
    keyPoints: [
      "Types are erased; casts are not checks",
      "Validate at every trust boundary",
      "Inside the boundary, rely on the validated type",
    ],
    tip:
      "Use the word 'trust boundary'. It shows you know where types stop and validation begins.",
  },
];

export default lessons;
