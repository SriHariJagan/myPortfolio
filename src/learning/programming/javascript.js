import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "var, let and const",
    prompt:
      "Compare var, let and const across scope, hoisting and reassignment.",
    summary:
      "var is function-scoped, while let and const are block-scoped; const prevents rebinding but not mutation.",
    analogy:
      "var is a label stuck to the whole room. let is a sealed box you can refill. const is a sealed box with the label glued on — you can change the contents but not point it somewhere else.",
    explanation: [
      "var is hoisted and initialised to undefined, so reading it early gives undefined. let and const are hoisted but live in the temporal dead zone until their declaration executes, so early access throws.",
      "Block scope means a let inside an if or for does not leak. const locks the binding only: an array or object assigned to const can still be mutated, which is the most common follow-up.",
    ],
    example: ex(
      "Scope and rebinding in one run",
      `function demo() {
  if (true) {
    var old = "leaks out";
    let modern = "block only";
    const fixed = { count: 0 };
  }

  console.log(old);          // "leaks out"
  // console.log(modern);    // ReferenceError

  fixed.count += 1;          // allowed: mutation
  console.log(fixed.count);  // 1
}`,
      "leaks out\n1"
    ),
    scenarios: [
      sc(
        "Loop closures",
        "Event handlers created in a for loop all log the final index when using var.",
        "let creates a fresh binding per iteration, so each handler keeps its own value."
      ),
      sc(
        "Configuration objects",
        "A module exports a default config that must not be replaced.",
        "const protects the reference while still allowing controlled field updates."
      ),
      sc(
        "Early reads",
        "A script reads a value before the declaration line and gets undefined with var.",
        "With let the same bug becomes a visible ReferenceError during development."
      ),
    ],
    keyPoints: [
      "var: function scope, hoisted as undefined",
      "let and const: block scope, temporal dead zone",
      "const blocks rebinding, not deep mutation",
    ],
    tip:
      "Default to const, use let only when reassigning, avoid var in new code — then explain the temporal dead zone in one sentence.",
  },
  {
    topic: "Primitive and reference types",
    prompt:
      "How do primitive and reference types differ when copied and compared?",
    summary:
      "Primitives are copied by value, while objects and arrays are copied by reference — the variable holds an address.",
    analogy:
      "Copying a number is photocopying a page. Copying an object is copying the address of a shared house; both names point to the same rooms.",
    explanation: [
      "Strings, numbers, booleans, null, undefined, symbols and bigints are primitives. Assignment copies the value, and equality compares the value.",
      "Objects, arrays and functions are reference types. Assignment copies the reference, so two variables can observe the same mutation, and equality compares identity rather than contents.",
    ],
    example: ex(
      "Copy vs shared reference",
      `const a = 10;
const b = a;          // independent copy
b;                    // 10

const user = { name: "Ada" };
const alias = user;   // same object
alias.name = "Grace";

console.log(user.name);          // "Grace"
console.log(user === alias);     // true
console.log({} === {});          // false
`,
      "Grace\ntrue\nfalse"
    ),
    scenarios: [
      sc(
        "React state updates",
        "A component mutates an object in state and the UI does not re-render.",
        "State updates must replace the reference; mutating in place keeps the same identity."
      ),
      sc(
        "Function arguments",
        "A helper modifies a passed object and unexpectedly changes the caller's data.",
        "Treat inputs as immutable or copy explicitly before editing."
      ),
      sc(
        "Caching",
        "A cached object is altered by one consumer and corrupts later reads.",
        "Store immutable data or return deep copies at the boundary."
      ),
    ],
    keyPoints: [
      "Primitives copy the value; objects copy the reference",
      "=== compares value for primitives, identity for objects",
      "Mutation through any alias is visible everywhere",
    ],
    tip:
      "Draw two arrows to one box for the object case. That single drawing answers half of all JavaScript interview follow-ups.",
  },
  {
    topic: "Type coercion",
    prompt:
      "Explain implicit and explicit coercion, and why == is dangerous.",
    summary:
      "Coercion converts values between types; == coerces before comparing, while === compares type and value.",
    analogy:
      "== is a translator who guesses what you meant. === asks whether you are literally the same thing.",
    explanation: [
      "Arithmetic coerces to numbers, + with a string concatenates, and truthiness converts to boolean. These rules are consistent but not intuitive at the edges.",
      "The abstract equality algorithm makes `0 == ''`, `null == undefined`, and `[] == false` all true. Use === unless you deliberately want to accept both null and undefined.",
    ],
    example: ex(
      "Coercion traps and the safe alternative",
      `console.log(1 + "2");       // "12"
console.log(1 - "2");       // -1
console.log([] == false);   // true
console.log(null == undefined); // true
console.log(null === undefined); // false

const input = "0";
console.log(Boolean(input)); // true: non-empty string
console.log(Number(input));  // 0
`,
      '"12"\n-1\ntrue\ntrue\nfalse\ntrue\n0'
    ),
    scenarios: [
      sc(
        "Query parameters",
        "A page value arrives as the string '0' and a truthiness check treats it as valid.",
        "Convert explicitly with Number and validate for NaN instead of relying on truthiness."
      ),
      sc(
        "Form input",
        "Totals concatenate instead of adding because input values are strings.",
        "Parse at the boundary, keep numbers as numbers, and format only for display."
      ),
      sc(
        "Null handling",
        "An optional field may be null or undefined.",
        "A deliberate == null check is clearer than two strict comparisons."
      ),
    ],
    keyPoints: [
      "Explicit conversion beats relying on coercion",
      "+ with any string concatenates",
      "Use === except for the intentional null/undefined check",
    ],
    tip:
      "Mention Object.is for NaN and -0 scenarios, then say why === is still the everyday default.",
  },
  {
    topic: "Scope and lexical scope",
    prompt:
      "What is lexical scope, and how does the scope chain resolve a variable?",
    summary:
      "Lexical scope means a function can access variables from where it was defined, resolved outward through a chain of environments.",
    analogy:
      "Your home address determines which local services you can reach. A different job does not change your home town.",
    explanation: [
      "Each function and block creates an environment record. Lookup checks the current scope, then the enclosing scope, up to the global scope; an unresolved name is a ReferenceError.",
      "Callback functions keep the scope of their definition, not the scope of the call site. That is why closures work and why leaking a long-lived callback can retain large data.",
    ],
    example: ex(
      "The scope is fixed where the function is written",
      `const greeting = "global";

function outer() {
  const greeting = "outer";

  function inner() {
    return greeting;      // closes over outer's binding
  }

  return inner;
}

console.log(outer()());   // "outer"
`,
      "outer"
    ),
    scenarios: [
      sc(
        "Event handlers",
        "A handler needs the component's local configuration after setup returns.",
        "Closures preserve that scope, but avoid capturing large objects you no longer need."
      ),
      sc(
        "Shadowing bugs",
        "A local variable with the same name hides the outer one.",
        "Use distinct names or reduce nesting; linters can flag accidental shadowing."
      ),
      sc(
        "Module privacy",
        "Helpers should not be reachable from outside a file.",
        "Top-level module scope is private by default; only exports are visible."
      ),
    ],
    keyPoints: [
      "Scope is determined by where code is written",
      "The chain resolves outward until global or ReferenceError",
      "Closures retain the defining scope, not the calling scope",
    ],
    tip:
      "Say lexical scope is about the definition site. Then show that inner() logs outer even when called elsewhere.",
  },
  {
    topic: "Hoisting",
    prompt: "What exactly is hoisted in JavaScript?",
    summary:
      "Function declarations are fully hoisted, var is hoisted as undefined, and let/const are hoisted but blocked by the temporal dead zone.",
    analogy:
      "Hoisting is a building inspector who posts the floor plan before furniture arrives. Functions are fully installed; var is an empty room; let is a locked room until inspection.",
    explanation: [
      "Before execution, declarations are scanned and bindings are created. Function declarations are callable early. var bindings exist but hold undefined until assignment.",
      "let and const bindings are created but cannot be read before initialisation. Class declarations behave like let, which is why extending or using a class early throws.",
    ],
    example: ex(
      "Three different hoisting behaviours",
      `sayHi();                 // works: function declaration

function sayHi() {
  console.log("hi");
}

console.log(count);      // undefined, not an error
var count = 1;

// console.log(score);   // ReferenceError: temporal dead zone
let score = 10;
`,
      "hi\nundefined"
    ),
    scenarios: [
      sc(
        "Utility ordering",
        "Functions are used above their definition in a file.",
        "Function declarations hoist, so the call works; keep the order readable anyway."
      ),
      sc(
        "Feature checks",
        "A var used before assignment is compared against a number.",
        "The value is undefined and the comparison silently fails; use let to fail fast."
      ),
      sc(
        "Class setup",
        "A subclass is defined before its base class in the module.",
        "Class declarations are not initialised early; import or declare the base first."
      ),
    ],
    keyPoints: [
      "Function declarations hoist with their body",
      "var hoists as undefined; assignments do not move",
      "let, const and class hoist into the TDZ",
    ],
    tip:
      "The precise phrasing is 'declarations are hoisted, initialisations are not'. That sentence alone answers most variations.",
  },
  {
    topic: "Closures",
    prompt:
      "What is a closure, and where have you used one in production?",
    summary:
      "A closure is a function that keeps access to variables from the scope where it was created, even after that scope returns.",
    analogy:
      "A closure is a backpack. The function carries the variables it needs wherever it goes.",
    explanation: [
      "Functions capture their lexical environment by reference. The captured variables stay alive as long as the function does, and every closure created in one call shares those bindings.",
      "Closures power factories, private state, debounce and memoisation. The cost is retention: a long-lived closure can keep a large object alive.",
    ],
    example: ex(
      "Private counter via a closure",
      `function createCounter(start = 0) {
  let count = start;

  return {
    increment: () => ++count,
    value: () => count,
  };
}

const counter = createCounter(10);
counter.increment();
counter.increment();

console.log(counter.value()); // 12
console.log(count);           // ReferenceError
`,
      "12\nReferenceError: count is not defined"
    ),
    scenarios: [
      sc(
        "Debounced search",
        "Every keystroke schedules a request, and the timer must survive between events.",
        "The closure keeps the timer id and the latest arguments without a global variable."
      ),
      sc(
        "API clients",
        "A client is preconfigured with a base URL and auth token.",
        "A factory returns methods that close over the config, so callers cannot tamper with it."
      ),
      sc(
        "Memory retention",
        "A cached callback keeps an entire component tree alive after unmount.",
        "Release large captured references when the work is done, or capture only the fields needed."
      ),
    ],
    keyPoints: [
      "Closures capture variables by reference, not snapshots",
      "Captured state stays alive while the function exists",
      "Closures give privacy but can retain memory",
    ],
    tip:
      "Give a real example, name the captured variable, then explain why it must survive. That structure sounds like experience, not a definition.",
  },
  {
    topic: "Execution context",
    prompt: "What is an execution context, and what does it contain?",
    summary:
      "An execution context is the environment in which code runs: a variable environment, a scope chain, and a this binding.",
    analogy:
      "An execution context is a desk setup for one task — the papers on it (bindings), the reference shelf (scope chain) and whose name is on the desk (this).",
    explanation: [
      "A context is created in two phases: creation (bindings registered) and execution (assignments happen). Each function call creates a new context; async callbacks resume existing ones.",
      "The call stack is the stack of active execution contexts. The global context sits at the bottom; module scope is its own context in ES modules.",
    ],
    example: ex(
      "What a function context captures",
      `const user = "global";

function show() {
  const user = "local";
  console.log(this?.tag, user);
}

show.call({ tag: "demo" }); // this comes from call()
`,
      "demo local"
    ),
    scenarios: [
      sc(
        "this bugs",
        "A method loses this when passed as a callback.",
        "The call site determines this unless it is bound or captured by an arrow function."
      ),
      sc(
        "Debugging",
        "A stack trace shows many anonymous frames.",
        "Named functions give each execution context a readable label in the trace."
      ),
      sc(
        "Module setup",
        "Top-level await and imports behave differently from a script.",
        "ES modules create a separate module context with strict mode by default."
      ),
    ],
    keyPoints: [
      "Context = bindings + scope chain + this",
      "Creation happens before execution",
      "The call stack holds active contexts",
    ],
    tip:
      "Explain the two phases, then connect them to hoisting and this. Execution context is the umbrella that makes both make sense.",
  },
  {
    topic: "Call stack",
    prompt: "What is the call stack, and what causes a stack overflow?",
    summary:
      "The call stack tracks active function calls; a stack overflow happens when recursion or nested calls exceed the engine's limit.",
    analogy:
      "The call stack is a pile of plates. You can only remove the top plate, so every call must return in reverse order.",
    explanation: [
      "Each call pushes a frame with its locals and return address; returning pops it. JavaScript's stack is single-threaded, so a long synchronous task blocks everything else.",
      "Unbounded recursion, or a recursive parser on hostile input, overflows the stack. Convert to a loop, an explicit worklist, or add a depth limit.",
    ],
    example: ex(
      "Reading a stack trace",
      `function a() { b(); }
function b() { c(); }
function c() { throw new Error("boom"); }

try {
  a();
} catch (error) {
  console.log(error.stack.split("\\n").slice(0, 4).join("\\n"));
}
`,
      "Error: boom\ntop frame is c, then b, then a"
    ),
    scenarios: [
      sc(
        "Blocking UI",
        "Sorting a huge array freezes clicks and animations.",
        "Break work into chunks or move it to a worker; the stack must unwind for rendering."
      ),
      sc(
        "Recursive JSON walk",
        "A deeply nested payload throws RangeError.",
        "Use an explicit stack and cap the depth for untrusted input."
      ),
      sc(
        "Error triage",
        "Production logs only show the message.",
        "Log the stack and retain async context so you can see the call path."
      ),
    ],
    keyPoints: [
      "One stack, last in first out",
      "Synchronous work blocks the only thread",
      "Deep recursion overflows; use a loop or worklist",
    ],
    tip:
      "Connect the stack to the UI: a blocking frame prevents rendering. That is why the event loop and microtasks matter.",
    diagram: flow("A stack in motion", [
      ["main()", "The first frame, sitting at the bottom."],
      ["calls a()", "Frame a is pushed on top."],
      ["calls b()", "Frame b is pushed; b cannot return until it finishes."],
      ["b returns", "Frame b is popped and a resumes."],
      ["a returns", "Frame a is popped; main continues."],
    ]),
  },
  {
    topic: "Event loop",
    prompt:
      "Explain the event loop and how it coordinates the stack, queues and rendering.",
    summary:
      "The event loop runs one task at a time, drains all microtasks after each task, and lets the browser render between turns.",
    analogy:
      "A single chef with one stove: finish the current dish, clear all quick garnishes, then start the next order.",
    explanation: [
      "Synchronous code runs on the call stack. When it empties, the loop takes one macrotask (timer, I/O, event), then drains the entire microtask queue before rendering or taking another task.",
      "Promises resolve into microtasks; setTimeout is a macrotask. An endless microtask chain starves rendering just as badly as a blocking loop.",
    ],
    example: ex(
      "The classic ordering question",
      `console.log("1");

setTimeout(() => console.log("2"), 0);

Promise.resolve().then(() => console.log("3"));

console.log("4");

// Output order:
// 1, 4, 3, 2
`,
      "1\n4\n3\n2"
    ),
    scenarios: [
      sc(
        "Dashboard loading",
        "Several API calls resolve while the spinner must keep animating.",
        "Microtasks finish quickly, but long chains can still block paint; chunk heavy processing."
      ),
      sc(
        "Timeout semantics",
        "setTimeout(fn, 0) is expected to run immediately.",
        "It waits for the current task plus microtasks and is clamped by the browser."
      ),
      sc(
        "Server request handling",
        "Node handles many connections on one thread.",
        "Never block the loop with CPU work; offload to a worker or split the job."
      ),
    ],
    keyPoints: [
      "One task at a time, then all microtasks",
      "Promises are microtasks; timers and I/O are macrotasks",
      "Rendering happens between turns, not during a task",
    ],
    tip:
      "State the order mechanically: run sync, drain microtasks, render, take one macrotask, repeat. No hand-waving needed.",
    diagram: flow("One event loop turn", [
      ["Run a task", "Execute one macrotask from the queue to completion."],
      ["Drain microtasks", "Run promise callbacks and queueMicrotask until empty."],
      ["Render", "The browser may style, layout and paint here."],
      ["Next task", "Pick the next timer or I/O callback and repeat."],
    ]),
  },
  {
    topic: "Microtasks and macrotasks",
    prompt:
      "What is the difference between the microtask and macrotask queues?",
    summary:
      "Microtasks run immediately after the current task and drain completely; macrotasks run one per loop turn.",
    analogy:
      "Microtasks are the dishes you must finish before leaving the kitchen. Macrotasks are the next customers waiting outside.",
    explanation: [
      "Promise reactions, queueMicrotask and MutationObserver callbacks are microtasks. Timers, I/O and UI events are macrotasks.",
      "Because microtasks drain fully, a promise that keeps scheduling another promise can starve timers and rendering. Recursive setTimeout yields to the loop; recursive promise chains do not.",
    ],
    example: ex(
      "Microtask before macrotask",
      `setTimeout(() => console.log("timeout"), 0);

Promise.resolve()
  .then(() => console.log("promise 1"))
  .then(() => console.log("promise 2"));

queueMicrotask(() => console.log("microtask"));

// promise 1, microtask, promise 2, timeout
`,
      "promise 1\nmicrotask\npromise 2\ntimeout"
    ),
    scenarios: [
      sc(
        "Batch updates",
        "Many synchronous notifications should trigger one render.",
        "Queue a microtask to coalesce updates after the current task."
      ),
      sc(
        "Rate limiting",
        "A promise chain retries immediately in a tight loop.",
        "Await a timer between retries so the event loop can breathe."
      ),
      sc(
        "Testing",
        "A test asserts before promise callbacks have run.",
        "Await a microtask or the promise itself; ordering is deterministic but not synchronous."
      ),
    ],
    keyPoints: [
      "Microtasks drain fully after each task",
      "Promises and queueMicrotask are microtasks",
      "Timers and I/O are macrotasks",
    ],
    tip:
      "If asked why a zero timeout runs last, say 'microtasks drain before the next macrotask' and stop.",
  },
  {
    topic: "Promises",
    prompt: "How does a promise work, and what are its states?",
    summary:
      "A promise represents a future value in one of three states: pending, fulfilled or rejected; it settles once and never changes again.",
    analogy:
      "A promise is a restaurant pager. It is pending while you wait, then rings once — success or a table is unavailable.",
    explanation: [
      "`then` registers reactions and returns a new promise, which enables chaining. Throwing inside a handler rejects the next promise in the chain.",
      "A settled promise is immutable. Errors propagate down the chain until a rejection handler catches them, and unhandled rejections surface as runtime warnings.",
    ],
    example: ex(
      "Chaining with error recovery",
      `fetch("/api/user")
  .then((response) => {
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.json();
  })
  .then((user) => user.name)
  .catch((error) => {
    console.error("failed:", error.message);
    return "guest";
  })
  .then((name) => console.log("hello", name));
`,
      'hello guest (when the request fails)'
    ),
    scenarios: [
      sc(
        "Request pipelines",
        "A response must be validated before the body is parsed.",
        "Throw inside then to skip to catch; returning a value continues the chain."
      ),
      sc(
        "Caching",
        "Several callers request the same resource at once.",
        "Cache the pending promise so all callers await one request instead of firing duplicates."
      ),
      sc(
        "Cleanup",
        "A spinner must stop whether the request succeeds or fails.",
        "Use finally for cleanup; it runs on both paths without changing the value."
      ),
    ],
    keyPoints: [
      "States: pending → fulfilled or rejected, once",
      "then returns a new promise, enabling chains",
      "finally runs on both success and failure",
    ],
    tip:
      "Say a promise is a placeholder for a value plus a state machine. Then explain that returning from then unwraps the next promise.",
  },
  {
    topic: "async/await",
    prompt:
      "How does async/await change promise code, and what does an async function return?",
    summary:
      "async/await is syntax over promises: an async function always returns a promise, and await pauses only that function, not the thread.",
    analogy:
      "await is a bookmark in your function. Other work continues elsewhere while you wait for the page to arrive.",
    explanation: [
      "`await` unwraps a promise inside an async function. The function suspends and resumes as a microtask when the promise settles; it does not block the event loop.",
      "Sequential awaits are correct when each step depends on the previous one. Independent work should run in parallel with Promise.all instead of a slow chain.",
    ],
    example: ex(
      "Sequential vs parallel",
      `async function loadDashboard() {
  // dependent work: wait for the user first
  const user = await fetchUser();

  // independent work: run both at once
  const [orders, alerts] = await Promise.all([
    fetchOrders(user.id),
    fetchAlerts(user.id),
  ]);

  return { user, orders, alerts };
}
`,
      "Independent requests overlap instead of running one after another"
    ),
    scenarios: [
      sc(
        "Onboarding flow",
        "Each step needs the id returned by the previous call.",
        "Sequential await is correct and readable; parallelising would break the dependency."
      ),
      sc(
        "Dashboard widgets",
        "Four widgets load from unrelated endpoints.",
        "Promise.all cuts total latency and lets one loading state cover all widgets."
      ),
      sc(
        "Retries",
        "A flaky integration must retry with backoff.",
        "Wrap await in a bounded loop with a delay; never retry forever without a cap."
      ),
    ],
    keyPoints: [
      "async always returns a promise",
      "await suspends the function, not the thread",
      "Use Promise.all for independent awaits",
    ],
    tip:
      "Mention that await inside a loop is often a latency bug. Showing the parallel version is an instant senior signal.",
  },
  {
    topic: "Promise.all, allSettled, race and any",
    prompt:
      "When would you use Promise.all, allSettled, race or any?",
    summary:
      "all fails fast, allSettled waits for every outcome, race settles with the first result, and any resolves with the first success.",
    analogy:
      "all is a relay team that is disqualified if one runner falls. allSettled hears every report. race stops at the first finisher. any waits for the first winner and ignores the dropouts.",
    explanation: [
      "Promise.all is right when every result is required and a single failure should stop the workflow. allSettled is for independent work where partial success is acceptable.",
      "race is commonly used for timeouts or first-response wins. any resolves with the first fulfilled promise and only rejects if all reject.",
    ],
    example: ex(
      "Choosing the right combinator",
      `const withTimeout = (promise, ms) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("timeout")), ms)
    ),
  ]);

const [user, orders] = await Promise.all([
  fetchUser(),
  fetchOrders(),
]);

const results = await Promise.allSettled([
  syncToCrm(),
  syncToErp(),
]);
const failures = results.filter((r) => r.status === "rejected");
`,
      "All requires both; allSettled reports partial success"
    ),
    scenarios: [
      sc(
        "Payment verification",
        "Both the gateway response and the ledger write must succeed before confirming.",
        "Promise.all stops immediately if either fails, avoiding a partial confirmation."
      ),
      sc(
        "Multi-service sync",
        "One downstream service is often unavailable.",
        "allSettled lets the successful syncs commit and the failures retry later."
      ),
      sc(
        "Slow dependency",
        "A third-party call can hang indefinitely.",
        "race against a timeout promise to fail fast and protect the request budget."
      ),
    ],
    keyPoints: [
      "all: any rejection rejects the whole result",
      "allSettled: always resolves with status per promise",
      "race: first settled; any: first fulfilled",
    ],
    tip:
      "Tie each combinator to a real workflow. Interviewers remember the payment and timeout examples far better than definitions.",
    diagram: flow("Choosing a combinator", [
      ["Need every result?", "Use Promise.all and fail fast."],
      ["Can some fail?", "Use Promise.allSettled and inspect statuses."],
      ["Need the first answer?", "Use Promise.race for timeouts or first response."],
      ["Need the first success?", "Use Promise.any and ignore individual rejections."],
    ]),
  },
  {
    topic: "Callback functions",
    prompt:
      "What is a callback, and how do you avoid callback hell?",
    summary:
      "A callback is a function passed to another function to be invoked later; promises and async/await flatten nested callbacks without changing the underlying idea.",
    analogy:
      "A callback is a phone number you leave: 'call me when the parcel arrives'. You do not stand at the door waiting.",
    explanation: [
      "Callbacks still power events, array methods and Node APIs. The problem is error handling and ordering when callbacks nest several levels deep.",
      "Use named functions for readability, handle errors with the error-first convention, and prefer promises for multi-step asynchronous flows.",
    ],
    example: ex(
      "Callback to promise",
      `// error-first callback style
function readConfig(path, callback) {
  fs.readFile(path, "utf8", (error, text) => {
    if (error) return callback(error);
    callback(null, JSON.parse(text));
  });
}

// promisified and easier to compose
const readConfigAsync = (path) =>
  fs.promises.readFile(path, "utf8").then(JSON.parse);

const config = await readConfigAsync("config.json");
`,
      "One rejected promise replaces nested error checks"
    ),
    scenarios: [
      sc(
        "Array processing",
        "Every item needs to be transformed or filtered.",
        "map, filter and reduce take callbacks and express the intent without a manual loop."
      ),
      sc(
        "Legacy APIs",
        "An older Node library only exposes error-first callbacks.",
        "Wrap it with util.promisify or a small Promise wrapper at the boundary."
      ),
      sc(
        "Event handling",
        "A button handler runs later, outside the setup function.",
        "The callback closes over its setup scope; remove listeners when the component unmounts."
      ),
    ],
    keyPoints: [
      "Callbacks defer execution; they do not make code asynchronous by themselves",
      "Error-first is the Node convention",
      "Promisify at the boundary, not in every caller",
    ],
    tip:
      "Explain that async/await is sugar over callbacks/promises. The callback model never disappeared.",
  },
  {
    topic: "Higher-order functions",
    prompt:
      "What is a higher-order function, and how does it improve a codebase?",
    summary:
      "A higher-order function takes a function as an argument or returns one, enabling composition instead of repetition.",
    analogy:
      "A higher-order function is a machine that accepts a tool. You change the tool, not the machine, to get a different result.",
    explanation: [
      "map, filter, reduce and sort are built-in higher-order functions. Factories such as debounce return a configured function, which is the other direction of the same idea.",
      "They remove loop boilerplate and name the operation. Overuse of long chains can hurt readability and performance; break a chain when the intent stops being obvious.",
    ],
    example: ex(
      "Composing behaviour",
      `const activeAdults = (users) =>
  users
    .filter((user) => user.active)
    .filter((user) => user.age >= 18)
    .map((user) => user.name);

const withRetry = (fn) => async (...args) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await fn(...args);
    } catch (error) {
      if (attempt === 2) throw error;
    }
  }
};
`,
      "The retry policy is reusable; the wrapped API stays unchanged"
    ),
    scenarios: [
      sc(
        "Data shaping",
        "An API needs filtering, sorting and mapping before rendering.",
        "A short chain reads like the requirement; extracted predicates can be unit tested."
      ),
      sc(
        "Cross-cutting behaviour",
        "Every API call needs retries or logging.",
        "A higher-order wrapper applies the policy once instead of in every function."
      ),
      sc(
        "React rendering",
        "A list needs a component per item.",
        "map is the idiomatic way to turn data into elements while keeping keys stable."
      ),
    ],
    keyPoints: [
      "Takes or returns a function",
      "map/filter/reduce are the everyday examples",
      "Name a reusable policy once instead of repeating it",
    ],
    tip:
      "Use debounce or withRetry as the example. Returning a function is the part candidates forget.",
  },
  {
    topic: "this keyword",
    prompt:
      "How is this determined in a function, and why do arrow functions behave differently?",
    summary:
      "this depends on how a function is called, except for arrow functions, which capture this from the surrounding scope.",
    analogy:
      "this is the word 'here'. In a letter, 'here' means where it was written — not where it is read. Arrow functions are letters; regular functions are live phone calls.",
    explanation: [
      "A method call sets this to the receiver. A plain call in strict mode sets it to undefined. call, apply and bind can set it explicitly.",
      "Arrow functions have no own this, arguments or prototype. They inherit this lexically, which is why they are ideal for callbacks and wrong for object methods that need their own receiver.",
    ],
    example: ex(
      "Four ways this is set",
      `const user = {
  name: "Ada",
  regular() { return this.name; },
  arrow: () => this?.name,
};

console.log(user.regular());       // "Ada"
console.log(user.arrow());         // undefined (lexical this)

const detached = user.regular;
// console.log(detached());        // undefined or TypeError in strict mode
console.log(detached.call(user));  // "Ada"
`,
      'Ada\nundefined\nAda'
    ),
    scenarios: [
      sc(
        "Passing methods as callbacks",
        "A class method loses this when passed to setTimeout.",
        "Bind it, wrap it in an arrow function, or use an arrow class field."
      ),
      sc(
        "React handlers",
        "A handler references this.state and throws on click.",
        "Class handlers need binding or arrow fields; function components avoid the issue."
      ),
      sc(
        "Event listeners",
        "A listener's this is the DOM element, not the component.",
        "Capture the component with an arrow function or bind the listener explicitly."
      ),
    ],
    keyPoints: [
      "Regular functions: this is the call-site receiver",
      "Arrow functions: this comes from the enclosing scope",
      "bind creates a new function with a fixed this",
    ],
    tip:
      "Do not answer 'this is the current object'. Answer 'this is determined by the call site, unless it is an arrow function'.",
  },
  {
    topic: "call, apply and bind",
    prompt: "Compare call, apply and bind with practical examples.",
    summary:
      "call invokes with explicit this and arguments, apply takes arguments as an array, and bind returns a new function with this fixed.",
    analogy:
      "call and apply are borrowing a tool for one job now; bind is taping your name to the tool for later.",
    explanation: [
      "All three replace the receiver. call and apply run immediately; apply is convenient when the arguments already exist as an array. bind freezes this and returns a reusable function.",
      "Partial application is a common use: bind also pre-fills leading arguments. This is different from currying, which transforms the function signature.",
    ],
    example: ex(
      "Borrowing and pre-binding",
      `function introduce(greeting, punctuation) {
  return greeting + ", " + this.name + punctuation;
}

const ada = { name: "Ada" };

introduce.call(ada, "Hello", "!");   // "Hello, Ada!"
introduce.apply(ada, ["Hi", "."]);   // "Hi, Ada."

const helloAda = introduce.bind(ada, "Hello");
helloAda("?");                       // "Hello, Ada?"
`,
      'Hello, Ada!\nHi, Ada.\nHello, Ada?'
    ),
    scenarios: [
      sc(
        "Method borrowing",
        "An array-like object needs array methods.",
        "Array.prototype.slice.call(arguments) borrowed behaviour before rest parameters existed."
      ),
      sc(
        "Utility modules",
        "A helper should run against different receivers.",
        "call applies it to one object immediately; bind creates a reusable version."
      ),
      sc(
        "Event handlers",
        "A method must keep its class instance when invoked later.",
        "Bind once at setup and store the bound function for removal later."
      ),
    ],
    keyPoints: [
      "call: args one by one, apply: args array, bind: returns a function",
      "bind also supports partial application",
      "Binding creates a new identity — keep it for removeEventListener",
    ],
    tip:
      "Mention the identity detail: a freshly bound handler cannot be removed because it is a different function.",
  },
  {
    topic: "Prototypes and prototype inheritance",
    prompt:
      "Explain the prototype chain and how property lookup works.",
    summary:
      "Objects inherit through a prototype chain; a missing property is looked up on __proto__ until Object.prototype, then undefined.",
    analogy:
      "The prototype chain is a family recipe book. If your page is missing, you ask your parent, then theirs — until someone has it.",
    explanation: [
      "Each object has an internal [[Prototype]] link. Reading a property walks that chain; writing creates an own property on the receiver, shadowing the inherited one.",
      "Functions have a prototype object used when called with new. It is separate from the function's own [[Prototype]], a distinction that trips people up.",
    ],
    example: ex(
      "Chain lookup and shadowing",
      `const animal = {
  eats: true,
  describe() { return "eats: " + this.eats; },
};

const rabbit = Object.create(animal);
rabbit.jumps = true;

console.log(rabbit.describe());  // inherited method
console.log(rabbit.eats);        // true

rabbit.eats = false;             // own property shadows
console.log(rabbit.eats);        // false
console.log(animal.eats);        // true
`,
      "eats: true\ntrue\nfalse\ntrue"
    ),
    scenarios: [
      sc(
        "Shared methods",
        "Thousands of instances need the same method without a copy each.",
        "Put methods on the prototype; instance data stays on the object."
      ),
      sc(
        "Class debugging",
        "A method exists on the class but not on the instance.",
        "The lookup walks up to the prototype; console.log shows own properties only."
      ),
      sc(
        "Framework internals",
        "Vue 2 or older libraries use prototype augmentation.",
        "Understand the chain before patching built-ins; global changes leak into every object."
      ),
    ],
    keyPoints: [
      "Prototype chain lookup ends at Object.prototype",
      "Assignment creates an own property and shadows the inherited one",
      "Do not modify built-in prototypes in application code",
    ],
    tip:
      "Draw the chain: instance → prototype → Object.prototype → null. Then explain shadowing with one assignment.",
    diagram: flow("Property lookup", [
      ["Read obj.name", "Check the object's own properties first."],
      ["Own property?", "Return it immediately if present."],
      ["Follow [[Prototype]]", "Check the next object in the chain."],
      ["Object.prototype", "The final shared ancestor for plain objects."],
      ["null", "Lookup ends; the result is undefined."],
    ]),
  },
  {
    topic: "Prototypal inheritance vs class syntax",
    prompt:
      "Does class syntax change inheritance in JavaScript, and what are the practical differences?",
    summary:
      "class is syntax over prototypes; it adds clearer intent, strict mode and better errors but the runtime model is still the prototype chain.",
    analogy:
      "Classes are a labelled dashboard on a manual gearbox. The gears are unchanged; the controls are easier to use.",
    explanation: [
      "A class body defines a constructor and methods on the prototype. extends links prototypes and sets up super for constructor and method calls.",
      "Classes are not hoisted as values and cannot be called without new. Fields and private members add syntax that prototype code has to emulate with closures.",
    ],
    example: ex(
      "The same model in two forms",
      `class Animal {
  #name;
  constructor(name) { this.#name = name; }
  speak() { return this.#name + " makes a sound"; }
}

class Dog extends Animal {
  speak() { return super.speak() + ": woof"; }
}

// prototype equivalent
function AnimalProto(name) { this.name = name; }
AnimalProto.prototype.speak = function () {
  return this.name + " makes a sound";
};
`,
      "new Dog(\"Rex\").speak() → \"Rex makes a sound: woof\""
    ),
    scenarios: [
      sc(
        "Code reviews",
        "A team is split between factory functions and classes.",
        "Pick one convention; both work, but mixed inheritance styles confuse readers."
      ),
      sc(
        "Private state",
        "A value must not be reachable from outside.",
        "Class private fields reinforce the rule at the language level; closures also work."
      ),
      sc(
        "Framework integration",
        "A library expects a class with an extendable prototype.",
        "Class syntax produces the expected shape and super calls."
      ),
    ],
    keyPoints: [
      "class is sugar over prototypes",
      "extends links both the prototype and the constructor",
      "Class declarations are not hoisted like function declarations",
    ],
    tip:
      "The key sentence: class does not replace prototypes, it standardises how you use them.",
  },
  {
    topic: "Shallow copy and deep copy",
    prompt:
      "What is the difference between a shallow and a deep copy, and how do you make each?",
    summary:
      "A shallow copy duplicates the top level but shares nested references; a deep copy recursively duplicates every level.",
    analogy:
      "A shallow copy is a new folder containing shortcuts to the same files. A deep copy duplicates the files too.",
    explanation: [
      "Spread and Object.assign copy own enumerable properties one level deep. Mutating a nested object through either copy affects both.",
      "structuredClone handles dates, maps, sets and cycles in modern browsers. JSON cloning silently drops undefined, functions and dates become strings.",
    ],
    example: ex(
      "Shallow vs deep",
      `const original = { name: "Ada", address: { city: "London" } };

const shallow = { ...original };
shallow.address.city = "Paris";
console.log(original.address.city); // "Paris"

const deep = structuredClone(original);
deep.address.city = "Rome";
console.log(original.address.city); // "Paris"
`,
      'Paris\nParis'
    ),
    scenarios: [
      sc(
        "State updates",
        "A nested field changes but the parent object is reused.",
        "Update the whole path immutably so React sees a new reference."
      ),
      sc(
        "Undo history",
        "A snapshot is stored before editing a document.",
        "A shallow copy shares nested nodes and corrupts history; deep clone is required."
      ),
      sc(
        "API payloads",
        "A request body is modified after being queued.",
        "Clone at the boundary so later mutations do not alter the queued payload."
      ),
    ],
    keyPoints: [
      "Spread is one level deep",
      "structuredClone handles cycles and binary data",
      "JSON round-trip loses undefined, functions and prototypes",
    ],
    tip:
      "Ask whether nested data is mutated. If yes, a shallow copy is a bug waiting for a user.",
  },
  {
    topic: "Destructuring",
    prompt:
      "How does destructuring improve readability, and what are the defaults and aliasing rules?",
    summary:
      "Destructuring extracts values from arrays or objects into local names, with defaults, renaming and nested patterns.",
    analogy:
      "Destructuring is unpacking a labelled parcel: take out exactly the items you need and give them local names.",
    explanation: [
      "Object patterns match by property name and can rename with `key: alias`. Array patterns match by position and can skip with commas.",
      "Defaults apply only when the value is undefined, not when it is null. Nested patterns throw if an intermediate object is missing, so guard when data is untrusted.",
    ],
    example: ex(
      "Defaults, renaming and rest",
      `const response = { data: { user: { name: "Ada" } }, status: 200 };

const {
  data: {
    user: { name: userName },
  },
  status = 500,
} = response;

const [first, , third = 0, ...rest] = [10, 20, undefined, 40];

console.log(userName, status); // Ada 200
console.log(first, third, rest); // 10 0 [40]
`,
      "Ada 200\n10 0 [40]"
    ),
    scenarios: [
      sc(
        "Function parameters",
        "A function takes a config object with optional fields.",
        "Destructure in the signature with defaults, so the body is not full of config.x."
      ),
      sc(
        "API responses",
        "A response nests fields several levels deep.",
        "Destructure with renaming, but guard missing parents before reaching deep."
      ),
      sc(
        "Swapping values",
        "Two variables must be exchanged without a temporary.",
        "Array destructuring assigns both in one expression."
      ),
    ],
    keyPoints: [
      "Defaults trigger only for undefined",
      "Rename with key: alias",
      "Rest collects the remainder; it must come last",
    ],
    tip:
      "Mention the null vs undefined default difference. It is the most common destructuring bug in APIs.",
  },
  {
    topic: "Spread and rest operators",
    prompt:
      "Despite sharing syntax, how do spread and rest differ?",
    summary:
      "Spread expands an iterable into values; rest collects remaining values into an array or object.",
    analogy:
      "Spread opens a box and pours its contents out. Rest sweeps the leftover items into a box.",
    explanation: [
      "Spread works in calls, array literals and object literals. It creates a shallow copy, not a deep one.",
      "Rest appears in function parameters and destructuring. It must be last and is a real array in parameters, unlike arguments.",
    ],
    example: ex(
      "Both directions in one example",
      `function sum(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}

const values = [1, 2, 3];
console.log(sum(...values));        // 6

const base = { theme: "dark", lang: "en" };
const override = { theme: "light" };
const merged = { ...base, ...override };
console.log(merged);                // { theme: "light", lang: "en" }
`,
      '6\n{ theme: "light", lang: "en" }'
    ),
    scenarios: [
      sc(
        "Immutable updates",
        "An item in a list must change without mutating the original array.",
        "Spread the array and replace one index or append a new item."
      ),
      sc(
        "Option merging",
        "Defaults must be overridden by user options.",
        "Spread defaults first, options second; later keys win."
      ),
      sc(
        "Variadic APIs",
        "A logging helper accepts any number of values.",
        "Rest parameters give a real array; arguments is array-like and less clear."
      ),
    ],
    keyPoints: [
      "Spread expands; rest collects",
      "Object spread is shallow",
      "Rest must be the last pattern element",
    ],
    tip:
      "Say the direction: spread out, rest in. Then note that object spread copies own enumerable properties only.",
  },
  {
    topic: "Map, Set, WeakMap and WeakSet",
    prompt:
      "When would you choose Map or Set over plain objects and arrays, and what makes WeakMap different?",
    summary:
      "Map and Set store unique keys and values with predictable performance; WeakMap and WeakSet hold objects weakly so they can be garbage collected.",
    analogy:
      "A Map is a labelled drawer cabinet. A Set is a guest list. A WeakMap is a note attached to a person — when the person leaves, the note goes too.",
    explanation: [
      "Map keys can be any type, preserves insertion order and has size. Set stores unique values. Both are iterable and avoid prototype-key collisions.",
      "WeakMap keys must be objects, are not enumerable and do not prevent garbage collection. That makes them ideal for attaching metadata to objects you do not own.",
    ],
    example: ex(
      "Choosing the right collection",
      `const counts = new Map();
counts.set("apple", 1);
counts.set("apple", counts.get("apple") + 1);

const unique = new Set([1, 2, 2, 3]);
console.log([...unique]); // [1, 2, 3]

const meta = new WeakMap();
function tag(object, value) {
  meta.set(object, value); // does not keep object alive
}
`,
      "[1, 2, 3]"
    ),
    scenarios: [
      sc(
        "Caching by object identity",
        "A helper caches computed data per DOM node.",
        "WeakMap releases entries when the node is removed; a plain Map would leak them."
      ),
      sc(
        "Deduplication",
        "A feed contains repeated ids.",
        "A Set removes duplicates in one pass and preserves order when spread."
      ),
      sc(
        "Frequency counting",
        "Counts use arbitrary keys that could collide with object properties.",
        "Map avoids prototype collisions and reports size directly."
      ),
    ],
    keyPoints: [
      "Map keys can be any type; object keys are strings or symbols",
      "Set stores unique values",
      "WeakMap/WeakSet keys are objects and do not prevent GC",
    ],
    tip:
      "The WeakMap answer is about memory: metadata that should disappear with its key. Say the word garbage collection.",
  },
  {
    topic: "Debouncing and throttling",
    prompt:
      "Explain debouncing and throttling, and when to use each.",
    summary:
      "Debounce waits for calls to stop before running once; throttle runs at most once per interval while calls continue.",
    analogy:
      "Debounce is an elevator waiting for people to stop entering before closing. Throttle is a ticket gate letting one person through every second.",
    explanation: [
      "Debounce is right for search input, resize settling and autosave: only the final state matters. Throttle is right for scroll and pointer events where steady updates matter.",
      "Both need cleanup. Cancel the timer on unmount and keep the latest arguments if the trailing call should use them.",
    ],
    example: ex(
      "Debounce with cancel",
      `function debounce(fn, delay = 300) {
  let timer;

  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };

  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

const search = debounce((query) => fetchResults(query), 300);
input.addEventListener("input", (e) => search(e.target.value));
`,
      "One request fires 300 ms after typing stops"
    ),
    scenarios: [
      sc(
        "Search suggestions",
        "Every keystroke triggers a network request.",
        "Debounce to one request after typing pauses, and cancel on unmount."
      ),
      sc(
        "Scroll progress",
        "A progress bar updates on every scroll event.",
        "Throttle with requestAnimationFrame or an interval so work stays bounded."
      ),
      sc(
        "Autosave",
        "A draft saves on every change and overloads the server.",
        "Debounce writes and flush on blur or navigation."
      ),
    ],
    keyPoints: [
      "Debounce: run after silence",
      "Throttle: run at most once per interval",
      "Always provide cancel and cleanup",
    ],
    tip:
      "Give the input vs scroll contrast. It shows you choose by user intent, not by which helper is more famous.",
  },
  {
    topic: "Currying",
    prompt: "What is currying, and how is partial application different?",
    summary:
      "Currying turns a function of several arguments into a chain of single-argument functions; partial application fixes some arguments and returns a function for the rest.",
    analogy:
      "Currying is a form that asks one question per page. Partial application is filling in the first page and handing the rest to someone else.",
    explanation: [
      "Currying enables reusable configurations: `add(1)` returns a function that adds one. It also composes cleanly with map and filter because each step is unary.",
      "JavaScript does not curry automatically; write a curry helper or use arrow functions. Do not curry everything — it can hurt readability when the arguments are not naturally staged.",
    ],
    example: ex(
      "Curried and partially applied",
      `const add = (a) => (b) => a + b;
const increment = add(1);
console.log(increment(5)); // 6

const curry = (fn) =>
  function curried(...args) {
    return args.length >= fn.length
      ? fn(...args)
      : (...next) => curried(...args, ...next);
  };

const multiply = curry((a, b, c) => a * b * c);
console.log(multiply(2)(3)(4)); // 24
`,
      "6\n24"
    ),
    scenarios: [
      sc(
        "Reusable formatters",
        "Many call sites need currency formatting with different currencies.",
        "Curry a format(currency)(amount) helper so each module fixes its currency once."
      ),
      sc(
        "Logging",
        "Every module logs with its own prefix.",
        "Create a logger once with the prefix and reuse it, instead of passing the prefix everywhere."
      ),
      sc(
        "Middleware",
        "Authorization depends on a role checked at setup time.",
        "A curried guard captures the role and returns the actual request handler."
      ),
    ],
    keyPoints: [
      "Currying = one argument per call; partial application = some arguments now",
      "Useful for configuration and composition",
      "Curry only when arguments are naturally staged",
    ],
    tip:
      "Many interviewers use the terms interchangeably. Define both, then say which one your example demonstrates.",
  },
  {
    topic: "Memoization",
    prompt:
      "What is memoization, and how do you avoid stale or unbounded caches?",
    summary:
      "Memoization caches a function's result by its arguments; it trades memory for speed and is only safe for pure functions.",
    analogy:
      "Memoization is a recipe card with today's results written on it. You only reuse it if the ingredients are exactly the same.",
    explanation: [
      "A Map keyed by arguments works for primitives. Multiple arguments need a stable composite key; objects need identity-based caching or a WeakMap.",
      "The cache must be bounded or invalidated. Unbounded caches grow forever, and stale entries return wrong results after the underlying data changes.",
    ],
    example: ex(
      "Memoize with a Map",
      `function memoize(fn) {
  const cache = new Map();

  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);

    const value = fn(...args);
    cache.set(key, value);
    return value;
  };
}

const slowSquare = (n) => {
  for (let i = 0; i < 1e7; i++);
  return n * n;
};

const fastSquare = memoize(slowSquare);
`,
      "The second call with the same number returns from cache"
    ),
    scenarios: [
      sc(
        "Expensive derived data",
        "A report recalculates totals on every render.",
        "Memoize by input identity and invalidate when the source data changes."
      ),
      sc(
        "Selectors",
        "Redux selectors recompute and break referential equality.",
        "A memoized selector returns the same reference until its inputs change."
      ),
      sc(
        "Rate-limited APIs",
        "A page requests the same config repeatedly.",
        "Cache the promise itself so concurrent callers share one request."
      ),
    ],
    keyPoints: [
      "Only memoize pure functions",
      "Key stability matters more than the cache implementation",
      "Bound the cache or define invalidation",
    ],
    tip:
      "Mention cache invalidation explicitly. An unbounded memo in a long-running app is a memory leak with extra steps.",
  },
  {
    topic: "Garbage collection",
    prompt: "How does JavaScript garbage collection decide what to free?",
    summary:
      "Engines reclaim objects that are no longer reachable from roots such as globals, the stack and active closures.",
    analogy:
      "A librarian removes books nobody can reach from the catalogue. A book referenced by a card in another book stays on the shelf.",
    explanation: [
      "Mark-and-sweep walks from roots and marks reachable objects; unmarked objects are reclaimed. Modern engines add generational collection because most objects die young.",
      "Reachability is not the same as usefulness. A global cache or an active listener keeps data reachable even when the app no longer needs it.",
    ],
    example: ex(
      "Reachability, not what you expect",
      `let session = { user: "ada", token: "secret" };

// reachable: held by the module binding
console.log(session.user);

session = null;   // object becomes unreachable and can be collected

// a listener keeps its closure alive until it is removed
const handler = () => console.log(session);
window.addEventListener("resize", handler);
// window.removeEventListener("resize", handler);
`,
      "Setting the binding to null releases the object; an active listener does not"
    ),
    scenarios: [
      sc(
        "Single-page apps",
        "Navigating away leaves old page data in memory.",
        "Remove listeners, clear timers and drop caches on teardown."
      ),
      sc(
        "Caches",
        "A Map grows with every request key.",
        "Use an LRU bound or WeakMap keyed by an object that naturally expires."
      ),
      sc(
        "Closures",
        "A small callback retains a huge payload.",
        "Capture only the fields needed, or release the reference after use."
      ),
    ],
    keyPoints: [
      "GC frees unreachable objects, not unused ones",
      "Roots include globals, the stack and live closures",
      "Listeners, timers and caches are common retainers",
    ],
    tip:
      "The precise phrase is 'reachable from a root'. It explains why an object you no longer use can still be retained.",
  },
  {
    topic: "Memory leaks",
    prompt:
      "What causes memory leaks in JavaScript, and how do you track one down?",
    summary:
      "Leaks are retained references — listeners, timers, caches, globals or closures — that keep objects reachable after their purpose ends.",
    analogy:
      "A leak is a tab you never close. The browser keeps the page alive because something still points at it.",
    explanation: [
      "Common causes: unremoved event listeners, uncleared intervals, detached DOM nodes held in arrays, unbounded caches and closures capturing large scopes.",
      "Use DevTools memory snapshots: take a baseline, repeat an action, force GC and compare. Look for growing detached nodes or retaining paths back to a root.",
    ],
    example: ex(
      "A listener that outlives its component",
      `function mountChart() {
  const data = new Array(1e6).fill(0);

  const onResize = () => render(data);
  window.addEventListener("resize", onResize);

  return () => {
    window.removeEventListener("resize", onResize);
    // data is now collectable
  };
}

const cleanup = mountChart();
// cleanup() when the chart is removed
`,
      "Without the cleanup, data stays reachable by the listener"
    ),
    scenarios: [
      sc(
        "React effects",
        "An effect subscribes to a store but never unsubscribes.",
        "Return a cleanup function from the effect and keep dependencies honest."
      ),
      sc(
        "Polling",
        "setInterval keeps running after the page unmounts.",
        "Store the interval id and clear it on teardown; prefer recursive setTimeout for drift control."
      ),
      sc(
        "SPA navigation",
        "Detached DOM nodes accumulate across routes.",
        "Profile heap snapshots and audit global registries and third-party widgets."
      ),
    ],
    keyPoints: [
      "Listeners and timers are the most common retainers",
      "Detached DOM nodes still count as reachable if referenced",
      "Snapshots + repeated actions reveal the retaining path",
    ],
    tip:
      "Describe the profiling loop, not just the causes: baseline, action, GC, compare, follow the retaining path.",
  },
  {
    topic: "ES modules and CommonJS",
    prompt:
      "Compare ES modules and CommonJS across loading, exports and runtime behaviour.",
    summary:
      "ES modules are statically analysable, asynchronous and live-bound; CommonJS is synchronous, dynamic and exports a value snapshot.",
    analogy:
      "ESM is a shipping manifest declared before loading. CommonJS is a shop where you browse and take items at runtime.",
    explanation: [
      "ESM uses import/export, is hoisted, runs in strict mode and binds exports live. It enables tree shaking because dependencies are known before execution.",
      "CommonJS uses require/module.exports, resolves synchronously and caches the module object. Destructured exports capture the value at require time, which is why some live bindings appear stale.",
    ],
    example: ex(
      "The same module in both systems",
      `// ES modules
// math.js
export const PI = 3.14159;
export function area(r) { return PI * r * r; }

// app.js
import { area } from "./math.js";

// CommonJS
// math.cjs
const PI = 3.14159;
module.exports = { PI, area: (r) => PI * r * r };

// app.cjs
const { area } = require("./math.cjs");
`,
      "ESM imports are live bindings; CommonJS exports are values on an object"
    ),
    scenarios: [
      sc(
        "Library publishing",
        "A package must work in both bundlers and Node.",
        "Publish ESM with an exports map and a CommonJS fallback for older consumers."
      ),
      sc(
        "Tree shaking",
        "A bundle ships unused utilities.",
        "ESM's static structure lets bundlers drop unused exports; CommonJS is harder to analyse."
      ),
      sc(
        "Circular imports",
        "Two modules import each other and one sees undefined.",
        "CommonJS returns a partial exports object; ESM uses live bindings, so ordering still matters."
      ),
    ],
    keyPoints: [
      "ESM: static, async, strict, live bindings",
      "CommonJS: synchronous require, cached exports object",
      "Use import/export for new code and interop deliberately",
    ],
    tip:
      "Explain tree shaking through static analysis. It is the practical difference interviewers care about.",
  },
  {
    topic: "Error handling",
    prompt:
      "How do you handle errors across synchronous code, promises and async functions?",
    summary:
      "Throw synchronously, reject promises, and catch at a boundary where you can log, map and decide whether to retry.",
    analogy:
      "Errors are smoke alarms. Each room can detect, but one central panel decides whether to call the fire brigade.",
    explanation: [
      "try/catch handles synchronous throws and awaited rejections. Promise chains need a terminal catch or an unhandled rejection surfaces.",
      "Create typed errors so callers can distinguish validation from infrastructure failures. Never swallow an error without logging or converting it into a meaningful result.",
    ],
    example: ex(
      "Typed error mapped at the boundary",
      `class NotFoundError extends Error {
  constructor(id) {
    super("User " + id + " not found");
    this.name = "NotFoundError";
    this.status = 404;
  }
}

async function getUser(id) {
  const user = await db.find(id);
  if (!user) throw new NotFoundError(id);
  return user;
}

app.get("/users/:id", async (req, res, next) => {
  try {
    res.json(await getUser(req.params.id));
  } catch (error) {
    next(error);   // central handler maps status
  }
});
`,
      "A missing user becomes a clean 404 response"
    ),
    scenarios: [
      sc(
        "API layer",
        "Every endpoint returns a different error shape.",
        "A central middleware maps typed errors to status codes and one response schema."
      ),
      sc(
        "Retries",
        "A transient network error fails a whole job.",
        "Retry only known transient errors, with a cap and backoff; never retry validation failures."
      ),
      sc(
        "Background jobs",
        "A rejected promise disappears silently.",
        "Attach a handler at the job runner boundary and record failures for replay."
      ),
    ],
    keyPoints: [
      "try/catch covers awaited rejections; chains need a catch",
      "Typed errors let callers react correctly",
      "Handle errors once at the boundary, not at every level",
    ],
    tip:
      "Say what the user sees, what gets logged and whether the operation is retryable. That is production error handling.",
  },
  {
    topic: "Iterators and generators",
    prompt:
      "What is the iterator protocol, and how do generators make custom iteration easier?",
    summary:
      "An iterator exposes next() returning { value, done }; a generator is a function that yields values lazily and implements that protocol automatically.",
    analogy:
      "An iterator is a ticket dispenser: press next, get one number. A generator is a machine that produces the next ticket only when asked.",
    explanation: [
      "Iterables implement Symbol.iterator; for...of, spread and destructuring consume them. This is how arrays, maps, sets and strings share one traversal protocol.",
      "Generators pause at yield and resume on next, which makes them ideal for lazy sequences, pagination and custom traversal. They are also two-way: next(value) can send a value back in.",
    ],
    example: ex(
      "Lazy pagination with a generator",
      `async function* paginate(url) {
  let next = url;

  while (next) {
    const response = await fetch(next);
    const page = await response.json();
    yield page.items;
    next = page.nextUrl;
  }
}

for await (const items of paginate("/api/items?page=1")) {
  render(items);
  if (enough()) break;   // lazily stops fetching
}
`,
      "Pages are fetched only as the consumer asks for them"
    ),
    scenarios: [
      sc(
        "Large result sets",
        "A report processes millions of rows.",
        "A generator streams one row at a time instead of materialising an array."
      ),
      sc(
        "Custom traversal",
        "A tree needs depth-first iteration across many shapes.",
        "A generator keeps traversal state in one readable function."
      ),
      sc(
        "Infinite sequences",
        "IDs or timestamps are produced on demand.",
        "An infinite generator is safe when consumers only take what they need."
      ),
    ],
    keyPoints: [
      "Iterator protocol: next() → { value, done }",
      "Generators implement iterables and can be async",
      "for...of and spread consume any iterable",
    ],
    tip:
      "Mention laziness as the reason to choose a generator. It changes memory behaviour, not just syntax.",
  },
];

export default lessons;
