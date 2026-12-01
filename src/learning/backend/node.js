import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Node.js architecture",
    prompt: "How is Node.js structured internally, and what does 'single-threaded' really mean?",
    summary:
      "Node is a JavaScript runtime made of V8 for execution, libuv for the event loop and async I/O, and Node's C++ bindings that expose the operating system to JavaScript.",
    analogy:
      "One fast waiter serving every table: the waiter takes orders and never stands idle waiting for the kitchen, because the kitchen works asynchronously in the background.",
    explanation: [
      "JavaScript runs on one main thread. When code starts I/O, libuv hands it to the OS or its thread pool and registers a callback; the main thread immediately returns to serving other work.",
      "That design makes Node excellent for many concurrent I/O-bound connections and poor for long CPU-bound computation, which blocks the only thread running JavaScript.",
    ],
    example: ex(
      "Concurrency without extra JS threads",
      `import http from "node:http";
import { readFile } from "node:fs/promises";

const server = http.createServer(async (req, res) => {
  // While this await is pending, the loop serves other requests.
  const page = await readFile("./index.html", "utf8");
  res.end(page);
});

server.listen(3000);

// 10k slow clients are fine; one synchronous 5s loop is not.`,
      "I/O waits happen off-thread; JavaScript never waits inline",
      "javascript"
    ),
    scenarios: [
      sc(
        "API servers",
        "Many requests wait on database or network calls.",
        "Node overlaps those waits instead of holding a thread per request."
      ),
      sc(
        "Realtime apps",
        "Thousands of idle WebSocket connections.",
        "A small number of event-driven connections scales cheaply."
      ),
      sc(
        "CPU-heavy work",
        "Image resizing or encryption on request.",
        "Move it to worker threads or a separate service; the main thread must stay free."
      ),
    ],
    keyPoints: [
      "V8 executes JS; libuv handles async I/O",
      "Single-threaded means one JS thread",
      "Optimised for I/O-bound, not CPU-bound work",
    ],
    tip:
      "Say 'the process has many threads, but only one runs your JavaScript'. That is the precise statement.",
    diagram: flow("Node's runtime", [
      ["JavaScript", "Runs on the main thread in V8."],
      ["Node APIs", "Bindings expose fs, net, crypto."],
      ["Libuv", "Event loop plus async I/O."],
      ["OS / thread pool", "Actual work happens here."],
      ["Callback", "Queued back to the main thread."],
    ]),
  },
  {
    topic: "V8 engine",
    prompt: "What does V8 do, and how does it make JavaScript fast?",
    summary:
      "V8 parses JavaScript, compiles it to bytecode, and JIT-compiles hot functions to optimised machine code while profiling types and object shapes.",
    analogy:
      "A translator who first produces a rough draft quickly, then rewrites the passages readers return to most into polished prose.",
    explanation: [
      "Ignition interprets bytecode; TurboFan optimises functions that run often. Inline caches remember which object shapes and types a call sees, so property access becomes a direct lookup.",
      "Performance depends on predictability. Monomorphic objects and stable types stay fast; changing shapes or mixing types triggers deoptimisation back to the interpreter.",
    ],
    example: ex(
      "Keep object shapes stable",
      `// Fast: every user has the same shape and field order
function makeUser(id) {
  return { id, name: "user-" + id, active: true };
}

// Slow: adding fields later changes the hidden class
function makeMessyUser(id) {
  const user = { id };
  user.name = "user-" + id;   // shape changes
  user.active = true;         // shape changes again
  return user;
}

const users = Array.from({ length: 10000 }, (_, i) => makeUser(i));`,
      "Stable shapes let the optimiser keep fast property access",
      "javascript"
    ),
    scenarios: [
      sc(
        "Hot loops",
        "A function runs millions of times.",
        "V8 optimises it after it becomes hot; keep types monomorphic."
      ),
      sc(
        "Object literals",
        "Records are created with inconsistent fields.",
        "Construct the full shape once so hidden classes stay stable."
      ),
      sc(
        "Memory tuning",
        "The process runs out of heap.",
        "Heap limits are a V8 flag, not an OS setting."
      ),
    ],
    keyPoints: [
      "Ignition interprets; TurboFan optimises hot code",
      "Hidden classes reward stable object shapes",
      "Deopts punish unpredictable types",
    ],
    tip:
      "Mention hidden classes and deoptimisation. Those two terms show you understand V8 beyond 'it is fast'.",
  },
  {
    topic: "Event loop",
    prompt: "What is the event loop, and how does it enable non-blocking I/O on one thread?",
    summary:
      "The event loop is a scheduler that repeatedly runs queued callbacks once the call stack is empty, so JavaScript never waits inline for I/O.",
    analogy:
      "A single checkout clerk: serve the current customer, then immediately take the next person in line instead of waiting for each one to find their wallet.",
    explanation: [
      "Synchronous code runs to completion on the stack. Async operations register callbacks and return; when the stack empties, the loop drains microtasks, then takes the next macrotask from a phase queue.",
      "Because there is one thread, any long synchronous block delays every queued callback. The loop is not a worker; it is a dispatcher.",
    ],
    example: ex(
      "Ordering: microtasks before the next timer",
      `console.log("1 sync");

setTimeout(() => console.log("4 timeout"), 0);

Promise.resolve().then(() => console.log("3 microtask"));

console.log("2 sync");

// Output: 1 sync, 2 sync, 3 microtask, 4 timeout`,
      "Promises run before timers because microtasks drain first",
      "javascript"
    ),
    scenarios: [
      sc(
        "Request handling",
        "A handler awaits a database call.",
        "The loop serves other requests while that promise is pending."
      ),
      sc(
        "UI responsiveness",
        "A click triggers heavy parsing.",
        "The work blocks rendering until the stack clears."
      ),
      sc(
        "Starvation",
        "A recursive promise chain never yields.",
        "Endless microtasks block timers and I/O callbacks."
      ),
    ],
    keyPoints: [
      "Callbacks run only when the stack is empty",
      "Microtasks drain before the next macrotask",
      "Blocking the stack blocks everything",
    ],
    tip:
      "Describe it as a queue plus a rule: run to completion, then pick the next callback. That is the whole model.",
    diagram: flow("The event loop", [
      ["Call stack", "Run synchronous code to completion."],
      ["Microtasks", "Drain promises and nextTick."],
      ["Timers", "Run due setTimeout callbacks."],
      ["Poll", "Handle I/O callbacks."],
      ["Repeat", "Loop back to the start."],
    ]),
  },
  {
    topic: "Event loop phases",
    prompt: "What are the phases of the Node event loop, and why does their order matter?",
    summary:
      "The loop cycles through timers, pending callbacks, idle/prepare, poll, check and close callbacks, draining nextTick and microtask queues between each phase.",
    analogy:
      "A airport runway schedule with fixed slots: departures, arrivals, maintenance, then the next cycle, with urgent messages handled between slots.",
    explanation: [
      "Timers runs due setTimeout/setInterval; poll waits for I/O; check runs setImmediate; close handles closed handles. process.nextTick and promise microtasks run between phases, not in a phase of their own.",
      "This explains the classic puzzles: setImmediate usually beats a zero-delay timer inside I/O, and nextTick beats promises because it drains first.",
    ],
    example: ex(
      "A phase ordering demo",
      `import { readFile } from "node:fs";

setTimeout(() => console.log("timer"), 0);
setImmediate(() => console.log("immediate"));

readFile(__filename, () => {
  console.log("io callback");
  setTimeout(() => console.log("timer in io"), 0);
  setImmediate(() => console.log("immediate in io"));
});

process.nextTick(() => console.log("nextTick"));
Promise.resolve().then(() => console.log("promise"));

// Typical: nextTick, promise, timer/immediate order varies,
// then io callback, immediate in io, timer in io.`,
      "Inside an I/O callback, setImmediate runs before the next timer",
      "javascript"
    ),
    scenarios: [
      sc(
        "Startup ordering",
        "Config must load before the server listens.",
        "nextTick runs before I/O callbacks but should not be overused."
      ),
      sc(
        "Deferring work",
        "A callback should yield before continuing.",
        "setImmediate yields after the current poll phase."
      ),
      sc(
        "Debugging odd order",
        "Logs appear in an unexpected sequence.",
        "Identify which phase each callback belongs to."
      ),
    ],
    keyPoints: [
      "Six phases, cycled continuously",
      "nextTick then microtasks between phases",
      "setImmediate belongs to the check phase",
    ],
    tip:
      "Draw the phases in order once. Most event-loop interview questions are answered by that drawing.",
    diagram: flow("Phase order", [
      ["Timers", "Due timeouts and intervals."],
      ["Pending", "Deferred system callbacks."],
      ["Poll", "I/O events, wait when idle."],
      ["Check", "setImmediate callbacks."],
      ["Close", "Closed handle callbacks, then repeat."],
    ]),
  },
  {
    topic: "Call stack",
    prompt: "What is the call stack, and what happens when it overflows?",
    summary:
      "The call stack is a LIFO list of active function frames; each call pushes a frame and each return pops it, and exceeding the limit throws a RangeError.",
    analogy:
      "A stack of sticky notes: you can only read or remove the top note, and piling too many on the desk makes the pile collapse.",
    explanation: [
      "A frame holds arguments, locals and the return address. Synchronous calls nest; async callbacks start fresh stacks after the loop picks them up.",
      "Deep or infinite recursion overflows the stack. Convert deep recursion to iteration or an explicit stack, and keep synchronous chains shallow.",
    ],
    example: ex(
      "Stack overflow and a loop fix",
      `function sumRecursive(n) {
  return n === 0 ? 0 : n + sumRecursive(n - 1);
}

sumRecursive(10000); // RangeError: Maximum call stack size exceeded

function sumLoop(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) total += i;
  return total;
}

sumLoop(10000); // 50005000 without growing the stack`,
      "Iteration trades stack depth for a constant amount of memory",
      "javascript"
    ),
    scenarios: [
      sc(
        "Deep recursion",
        "A tree walk crashes on large input.",
        "Use an explicit stack or an iterative traversal."
      ),
      sc(
        "Error traces",
        "A stack trace points to the failing call chain.",
        "Read bottom-up to find the origin, not just the throw site."
      ),
      sc(
        "Async boundaries",
        "A trace stops at an await.",
        "Async stacks need async_hooks or explicit context."
      ),
    ],
    keyPoints: [
      "LIFO frames, push on call, pop on return",
      "Overflow throws RangeError",
      "Each async callback starts a new stack",
    ],
    tip:
      "Say the stack stores frames, not variables in general. Closure variables live on the heap.",
  },
  {
    topic: "Libuv",
    prompt: "What does libuv provide, and why does Node depend on it?",
    summary:
      "Libuv is the C library underneath Node that provides the event loop, asynchronous I/O, a thread pool, timers and cross-platform OS abstractions.",
    analogy:
      "The engine room below deck: the captain gives orders, but libuv turns them into real work across different engine types.",
    explanation: [
      "Operating systems expose different async mechanisms: epoll on Linux, kqueue on macOS, IOCP on Windows. Libuv hides that difference behind one event loop.",
      "It also owns the thread pool used for operations the OS cannot do asynchronously, such as some file system calls, DNS lookup and crypto.",
    ],
    example: ex(
      "The same code, different OS primitives",
      `import { readFile } from "node:fs";

// On Linux libuv uses epoll; on macOS kqueue; on Windows IOCP.
// Your code is identical because libuv abstracts the difference.
readFile("./data.json", "utf8", (err, data) => {
  if (err) throw err;
  console.log(data.length);
});`,
      "Portability is the point: one API over three OS models",
      "javascript"
    ),
    scenarios: [
      sc(
        "Cross-platform services",
        "The same image runs on Linux and Windows.",
        "Libuv keeps the event loop semantics consistent."
      ),
      sc(
        "File I/O",
        "Reads are not always natively async.",
        "Libuv dispatches them to the thread pool."
      ),
      sc(
        "DNS",
        "Lookups can block.",
        "dns.lookup uses the thread pool; dns.resolve uses the network."
      ),
    ],
    keyPoints: [
      "Libuv supplies the event loop",
      "It abstracts epoll, kqueue and IOCP",
      "It owns the thread pool",
    ],
    tip:
      "Name the three OS mechanisms: epoll, kqueue, IOCP. That detail distinguishes a real answer.",
  },
  {
    topic: "Thread pool",
    prompt: "What uses Node's thread pool, and how do you size it?",
    summary:
      "Libuv's thread pool runs work the OS cannot complete asynchronously — file system operations, DNS lookup, crypto and zlib — with four threads by default.",
    analogy:
      "A small team of kitchen assistants: they handle chopping and prep, but if all four are busy, new prep tasks queue up.",
    explanation: [
      "JavaScript never runs on these threads. They execute native operations and hand results back to the event loop. The default size is four, set with UV_THREADPOOL_SIZE before startup.",
      "If every request needs a slow hash or many file reads, the pool becomes the bottleneck even though the JS thread looks idle. Raise the pool for I/O-heavy crypto work, or use worker threads for CPU work.",
    ],
    example: ex(
      "Saturating the pool",
      `import { pbkdf2 } from "node:crypto";

// Four default threads: the fifth hash waits even though JS is free.
for (let i = 0; i < 8; i++) {
  pbkdf2("password", "salt", 200000, 64, "sha512", () => {
    console.log("hash done", i);
  });
}

// Start with a larger pool when hashing dominates:
// UV_THREADPOOL_SIZE=8 node server.js`,
      "Hashing is off-thread but still limited by pool size",
      "javascript"
    ),
    scenarios: [
      sc(
        "Password hashing",
        "Login traffic spikes.",
        "Expensive hashes queue on four threads; size the pool and rate-limit."
      ),
      sc(
        "Bulk file processing",
        "Thousands of reads at once.",
        "The pool throttles concurrency; stream or batch instead of firing all."
      ),
      sc(
        "CPU work",
        "Compression or image work is heavy.",
        "Worker threads or a job service beat enlarging the pool."
      ),
    ],
    keyPoints: [
      "Default four threads",
      "Used by fs, dns.lookup, crypto and zlib",
      "Set UV_THREADPOOL_SIZE before startup",
    ],
    tip:
      "Distinguish the thread pool from the main thread. JavaScript is single-threaded; the pool is native.",
  },
  {
    topic: "Blocking vs non-blocking operations",
    prompt: "What makes an operation blocking in Node, and how do you avoid it?",
    summary:
      "A blocking operation holds the single JavaScript thread until it finishes, stalling every queued callback; non-blocking operations delegate and return immediately.",
    analogy:
      "A cashier who leaves the till to fetch stock blocks the whole queue; one who radios a colleague keeps serving.",
    explanation: [
      "Sync fs calls, long loops, large JSON parsing and CPU-heavy crypto are blocking. Every request behind them waits, so latency spikes under load even if CPU looks low.",
      "Use async APIs, streams for large data, worker threads or child processes for CPU work, and keep per-request synchronous work small.",
    ],
    example: ex(
      "Same read, two consequences",
      `import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";

// Blocks the loop: no other request runs during the read
app.get("/blocking", (req, res) => {
  res.end(readFileSync("./big.json"));
});

// Yields: the loop serves others while the read is pending
app.get("/non-blocking", async (req, res) => {
  res.end(await readFile("./big.json"));
});`,
      "Both read the file; only the async version yields the thread",
      "javascript"
    ),
    scenarios: [
      sc(
        "Health checks",
        "The service times out under load.",
        "A sync call in the request path starves the event loop."
      ),
      sc(
        "Large payloads",
        "Parsing a 50 MB JSON body.",
        "Stream and parse incrementally instead of one synchronous parse."
      ),
      sc(
        "Startup scripts",
        "A CLI can afford sync calls.",
        "Sync is acceptable when nothing else is waiting."
      ),
    ],
    keyPoints: [
      "Blocking means holding the only JS thread",
      "Async APIs yield; sync APIs do not",
      "Offload CPU work to workers",
    ],
    tip:
      "The test is 'what else could run?'. If the answer is nothing, the operation is blocking.",
  },
  {
    topic: "Streams",
    prompt: "Why use streams instead of reading whole files or responses into memory?",
    summary:
      "Streams process data incrementally in chunks with backpressure, keeping memory bounded regardless of input size.",
    analogy:
      "Drinking through a straw rather than pouring the whole bottle into your mouth: you take what you can handle, at your own pace.",
    explanation: [
      "A readable stream emits chunks; a writable consumes them; transform sits in between. When the writable is slower, backpressure pauses the source so memory does not balloon.",
      "Use pipeline to connect streams and propagate errors and cleanup. Handle errors on every stage; an unhandled stream error can crash the process.",
    ],
    example: ex(
      "Pipe a large file through gzip",
      `import { createReadStream, createWriteStream } from "node:fs";
import { createGzip } from "node:zlib";
import { pipeline } from "node:stream/promises";

await pipeline(
  createReadStream("./access.log"),   // source
  createGzip(),                       // transform
  createWriteStream("./access.log.gz") // destination
);

// Memory stays flat even if the log is several gigabytes.`,
      "Backpressure keeps the buffer small",
      "javascript"
    ),
    scenarios: [
      sc(
        "File export",
        "Users download a multi-GB CSV.",
        "Stream rows instead of building one giant string."
      ),
      sc(
        "Proxying",
        "Forward an upload to object storage.",
        "Pipe the request body through without buffering it."
      ),
      sc(
        "ETL",
        "Transform lines on the fly.",
        "Transform streams apply logic chunk by chunk."
      ),
    ],
    keyPoints: [
      "Chunks, not whole payloads",
      "Backpressure bounds memory",
      "pipeline handles errors and cleanup",
    ],
    tip:
      "Say 'backpressure' explicitly. It is the reason streams beat manual chunk handling.",
    diagram: flow("Stream flow", [
      ["Readable", "Emits chunks of data."],
      ["Transform", "Modifies each chunk."],
      ["Writable", "Consumes at its own pace."],
      ["Backpressure", "Slow consumer pauses the source."],
      ["Done", "pipeline resolves or rejects once."],
    ]),
  },
  {
    topic: "Buffers",
    prompt: "What is a Buffer, and what should you watch when using one?",
    summary:
      "A Buffer is a fixed-length block of raw bytes allocated outside the V8 heap, used for binary data, encodings and I/O boundaries.",
    analogy:
      "A shipping container of fixed size: it holds raw cargo efficiently, but you must know its capacity and not assume it is text.",
    explanation: [
      "Buffers convert to and from strings with an encoding such as utf8 or base64. Because they are fixed-size, writing past the length is impossible, but indices can still be wrong.",
      "slice and subarray share the underlying memory; copying needs Buffer.from or Buffer.alloc and copy. Large retained buffers show as external memory, not heap.",
    ],
    example: ex(
      "Bytes, encoding and shared memory",
      `const buf = Buffer.from("hello", "utf8");

buf.length;              // 5
buf.toString("hex");     // "68656c6c6f"
buf.toString("base64");  // "aGVsbG8="

const view = buf.subarray(0, 2);  // shares memory
view[0] = 0x48;                   // "H"
buf.toString();                   // "Hello"

const copy = Buffer.from(buf);    // independent copy`,
      "subarray is a view; Buffer.from copies",
      "javascript"
    ),
    scenarios: [
      sc(
        "Binary protocols",
        "Parsing a TCP frame.",
        "Read fixed offsets and decode with the right endianness."
      ),
      sc(
        "File signatures",
        "Detecting a PNG header.",
        "Compare known byte sequences, not decoded text."
      ),
      sc(
        "Memory leaks",
        "External memory grows.",
        "A small subarray can retain a huge backing buffer."
      ),
    ],
    keyPoints: [
      "Raw bytes, fixed length, outside the heap",
      "Encoding matters when converting",
      "subarray shares memory, Buffer.from copies",
    ],
    tip:
      "Mention that Buffers count as external memory. It explains memory reports that ignore the heap.",
  },
  {
    topic: "File system",
    prompt: "How should you use the file system safely in a Node service?",
    summary:
      "Use fs/promises or streams, handle errors explicitly, write atomically, and never build paths from untrusted input without validation.",
    analogy:
      "Filing documents in a shared cabinet: label clearly, write to a scratch copy first, and never let a visitor choose the folder path.",
    explanation: [
      "The callback, sync and promise APIs cover the same operations. In servers prefer promises and streams; sync calls are for startup or CLI tools.",
      "Atomic writes go to a temp file then rename, so readers never see half a file. Validate and normalise user-supplied paths to prevent traversal.",
    ],
    example: ex(
      "Atomic write with the promise API",
      `import { writeFile, rename, readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";

async function saveJson(file, value) {
  const tmp = path.join(path.dirname(file), randomUUID() + ".tmp");
  await writeFile(tmp, JSON.stringify(value), "utf8");
  await rename(tmp, file);   // atomic on the same filesystem
}

async function loadJson(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}`,
      "Readers see either the old file or the complete new one",
      "javascript"
    ),
    scenarios: [
      sc(
        "Config files",
        "A reload must not read a partial write.",
        "Write to a temp file then rename atomically."
      ),
      sc(
        "Uploads",
        "Users supply file names.",
        "Validate against an allowlist; never concatenate raw input into a path."
      ),
      sc(
        "Log rotation",
        "Files grow without bound.",
        "Stream appends and rotate by renaming on a schedule."
      ),
    ],
    keyPoints: [
      "Prefer fs/promises and streams in servers",
      "Atomic write = temp file plus rename",
      "Validate paths against traversal",
    ],
    tip:
      "Say 'temp file then rename' for atomicity. It is the standard answer and easy to remember.",
  },
  {
    topic: "Events and EventEmitter",
    prompt: "How does EventEmitter work, and what are its failure modes?",
    summary:
      "EventEmitter is Node's in-process pub/sub: listeners register with on or once, emit invokes them synchronously, and an unhandled error event throws.",
    analogy:
      "A office intercom: anyone can listen for an announcement, and the speaker does not need to know who is listening.",
    explanation: [
      "emit runs listeners synchronously in registration order. once auto-removes after the first call. off or removeListener unsubscribes.",
      "The error event is special: emitting it with no listener throws. Long-lived emitters leak if listeners are never removed, and a throwing listener propagates to the emitter's caller.",
    ],
    example: ex(
      "A safe emitter",
      `import { EventEmitter } from "node:events";

const bus = new EventEmitter();

bus.on("error", (error) => {
  console.error("bus error:", error.message);
});

function subscribe(handler) {
  bus.on("order.created", handler);
  return () => bus.off("order.created", handler);
}

const stop = subscribe((order) => console.log("ship", order.id));
bus.emit("order.created", { id: 7 });
stop();   // no leak after unsubscribe`,
      "Error is handled; the subscriber can detach itself",
      "javascript"
    ),
    scenarios: [
      sc(
        "Domain events",
        "Order placement triggers several reactions.",
        "Listeners decouple shipping, email and analytics."
      ),
      sc(
        "Resource monitoring",
        "A socket emits data and close.",
        "once for close prevents duplicate cleanup."
      ),
      sc(
        "Memory leaks",
        "Listeners accumulate per request.",
        "Unsubscribe on request end or use a bounded emitter."
      ),
    ],
    keyPoints: [
      "emit runs listeners synchronously",
      "once auto-unsubscribes",
      "An unhandled error event throws",
    ],
    tip:
      "Always mention the error event rule. It is the most common EventEmitter footgun.",
  },
  {
    topic: "Worker threads",
    prompt: "When should you use worker threads instead of the main thread?",
    summary:
      "worker_threads run JavaScript on separate threads with their own isolates, communicating by message passing, ideal for CPU-bound work that would block the event loop.",
    analogy:
      "Hiring a specialist in a separate office: they do the heavy analysis and send back the result, leaving the front desk free.",
    explanation: [
      "Each worker has its own V8 isolate and memory; you share data by posting messages or transferring ArrayBuffers. Workers suit hashing, parsing, image work and compression.",
      "They are not free: startup and messaging cost, and shared mutable state is not possible. For I/O-bound work the event loop is already efficient and a worker adds overhead.",
    ],
    example: ex(
      "Offload a CPU-heavy hash",
      `import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { createHash } from "node:crypto";

if (isMainThread) {
  const worker = new Worker(new URL(import.meta.url));

  worker.on("message", (digest) => console.log("digest", digest));
  worker.postMessage("data-to-hash");
} else {
  parentPort.on("message", (data) => {
    let hash = createHash("sha256");
    for (let i = 0; i < 100000; i++) hash = createHash("sha256").update(hash.digest("hex") + data);
    parentPort.postMessage(hash.digest("hex"));
  });
}`,
      "The main thread keeps serving while the worker computes",
      "javascript"
    ),
    scenarios: [
      sc(
        "Image processing",
        "Resizing blocks requests.",
        "A worker pool keeps the loop responsive."
      ),
      sc(
        "Parsing",
        "A large document takes seconds.",
        "Parse in a worker and return structured data."
      ),
      sc(
        "Crypto",
        "Key derivation is expensive.",
        "Workers parallelise across cores; the thread pool does not run JS."
      ),
    ],
    keyPoints: [
      "Separate threads and isolates",
      "Message passing, not shared mutable state",
      "For CPU-bound, not I/O-bound work",
    ],
    tip:
      "Contrast with the libuv thread pool: that runs native operations, workers run JavaScript.",
  },
  {
    topic: "Child processes",
    prompt: "When do you need child processes rather than workers?",
    summary:
      "Child processes run separate programs or isolated Node instances with their own memory and PID, communicating over stdio or IPC; use them for external tools and crash isolation.",
    analogy:
      "Hiring an outside contractor with their own workshop: they can use any tools they like, and if their workshop burns down yours is unaffected.",
    explanation: [
      "spawn streams stdio for long-running commands; exec buffers output and is convenient for small commands; fork starts a Node module with an IPC channel.",
      "Because the child is a separate process, a crash or memory blow-up does not take down the parent. The cost is startup time and serialisation across the boundary.",
    ],
    example: ex(
      "Run an external tool safely",
      `import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

// execFile avoids a shell, so arguments cannot inject commands.
const { stdout } = await run("git", ["rev-parse", "--short", "HEAD"], {
  timeout: 5000,
  maxBuffer: 1024 * 1024,
});

console.log("commit", stdout.trim());`,
      "No shell interpolation means no shell injection",
      "javascript"
    ),
    scenarios: [
      sc(
        "External binaries",
        "Call ffmpeg or ImageMagick.",
        "spawn or execFile keeps the tool out of your process."
      ),
      sc(
        "Isolation",
        "A plugin may crash.",
        "A child process contains the failure."
      ),
      sc(
        "Parallel scripts",
        "Run a build step per package.",
        "fork gives each task its own event loop and IPC."
      ),
    ],
    keyPoints: [
      "Separate process, separate memory",
      "spawn streams; exec buffers; fork adds IPC",
      "Prefer execFile over shell execution",
    ],
    tip:
      "Say 'a worker shares the process; a child process does not'. That is the clean distinction.",
  },
  {
    topic: "Clustering",
    prompt: "How does clustering let Node use multiple CPU cores?",
    summary:
      "The cluster module forks several Node processes that share a server port, so each worker has its own event loop and the OS or primary distributes connections.",
    analogy:
      "Opening several checkout lanes in one shop: customers queue once, but several cashiers serve in parallel.",
    explanation: [
      "A single Node process uses one core for JavaScript. cluster starts a primary that forks workers; the primary accepts connections and hands them to workers (round-robin by default on most platforms).",
      "Workers do not share memory, so sessions and caches must live in a shared store such as Redis. A worker crash should be replaced by the primary, and restarts should be graceful.",
    ],
    example: ex(
      "One worker per core",
      `import cluster from "node:cluster";
import http from "node:http";
import { availableParallelism } from "node:os";

if (cluster.isPrimary) {
  const cpus = availableParallelism();

  for (let i = 0; i < cpus; i++) cluster.fork();

  cluster.on("exit", (worker) => {
    console.error("worker died", worker.process.pid);
    cluster.fork();   // replace it
  });
} else {
  http.createServer((req, res) => res.end("pid " + process.pid)).listen(3000);
}`,
      "Each core runs its own event loop",
      "javascript"
    ),
    scenarios: [
      sc(
        "CPU utilisation",
        "One core is pegged, others idle.",
        "Cluster spreads connections across cores."
      ),
      sc(
        "Zero-downtime restart",
        "Deploys must not drop requests.",
        "Replace workers one at a time behind the primary."
      ),
      sc(
        "Shared state",
        "Sessions vanish on restart.",
        "Move state to Redis; workers cannot share memory."
      ),
    ],
    keyPoints: [
      "Multiple processes, one shared port",
      "Each worker has its own event loop",
      "State must live outside the process",
    ],
    tip:
      "In containers, prefer one process per container and let Kubernetes scale. Cluster is for single-host deployments.",
    diagram: flow("Cluster model", [
      ["Primary", "Owns the listening port."],
      ["Fork", "Starts one worker per core."],
      ["Distribute", "Hands connections to workers."],
      ["Workers", "Run independent event loops."],
      ["Replace", "Respawn a crashed worker."],
    ]),
  },
  {
    topic: "Memory management",
    prompt: "Where does Node memory go, and what causes leaks?",
    summary:
      "JavaScript objects live on the V8 heap, Buffers and native structures live outside it, and memory leaks come from unintended references that prevent garbage collection.",
    analogy:
      "A warehouse with a strict inventory: anything still on a shelf is retained, so forgetting to remove old stock fills the building.",
    explanation: [
      "V8 reclaims unreachable objects. Leaks are usually reachable-but-unwanted: growing caches, listeners never removed, closures capturing large data, globals and unbounded queues.",
      "Watch both heapUsed and external memory. Take heap snapshots and compare retained sizes to find what grows between two points in time.",
    ],
    example: ex(
      "Three common leaks",
      `// 1. Unbounded cache
const cache = new Map();          // never evicted

// 2. Listener growth
function track(req) {
  emitter.on("data", () => save(req));  // never removed
}

// 3. Closure retaining a large buffer
function makeHandler() {
  const huge = Buffer.alloc(50 * 1024 * 1024);
  return () => huge.length;       // huge stays alive
}

// Fix: bounded caches, off() on cleanup, capture only what you need.`,
      "All three objects are reachable, so GC cannot help",
      "javascript"
    ),
    scenarios: [
      sc(
        "Long-running services",
        "RSS climbs for days.",
        "A retained cache or listener list is the usual cause."
      ),
      sc(
        "File handling",
        "External memory dominates.",
        "Large Buffers are outside the heap; stream instead of buffering."
      ),
      sc(
        "Incident response",
        "The process restarts under load.",
        "Capture a heap snapshot before the crash and compare."
      ),
    ],
    keyPoints: [
      "Heap for JS objects, external for Buffers",
      "Leaks are reachable references",
      "Bound caches and remove listeners",
    ],
    tip:
      "Say 'a leak is not unreachable memory; it is memory you forgot you still reference'.",
  },
  {
    topic: "Garbage collection",
    prompt: "How does V8 garbage collection work, and why do pauses happen?",
    summary:
      "V8 uses generational GC: young objects are collected often by scavenging, old objects by mark-sweep-compact; pauses occur when collection must stop JavaScript.",
    analogy:
      "A cleaner who tidies the busy front desk constantly, but occasionally has to ask everyone to step back while the back store is reorganised.",
    explanation: [
      "New objects start in the young generation; survivors are promoted. The old generation is collected less often with mark-sweep-compact, which can pause the thread.",
      "Most GC is incremental or concurrent, but some phases stop the world. Large live heaps and allocation bursts increase pause risk; tune the heap limit only with evidence.",
    ],
    example: ex(
      "Observe GC and set a sane limit",
      `import { PerformanceObserver } from "node:perf_hooks";

new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.log("gc", entry.duration.toFixed(1), "ms", entry.detail?.kind);
    // kind: 1 scavenge, 2 mark-sweep-compact, 4 incremental
  }
}).observe({ entryTypes: ["gc"] });

// Run with a larger old space only when the workload needs it:
// node --max-old-space-size=2048 server.js`,
      "Measure pauses before changing heap limits",
      "javascript"
    ),
    scenarios: [
      sc(
        "Latency spikes",
        "p99 latency jumps periodically.",
        "GC pauses may be the cause; check GC logs."
      ),
      sc(
        "Large heaps",
        "The default limit is too small.",
        "Raise max-old-space-size deliberately, not blindly."
      ),
      sc(
        "Allocation churn",
        "Short-lived objects flood the young generation.",
        "Reuse buffers and avoid per-request large allocations."
      ),
    ],
    keyPoints: [
      "Young generation scavenges often",
      "Old generation marks, sweeps, compacts",
      "Some phases stop the world",
    ],
    tip:
      "Mention generational collection and stop-the-world pauses. That is the core of a credible answer.",
  },
  {
    topic: "Error handling",
    prompt: "How should errors be handled across sync, async and event boundaries in Node?",
    summary:
      "Catch errors at boundaries, use typed domain errors, propagate async failures through promises, and treat uncaught exceptions as fatal rather than recoverable.",
    analogy:
      "A building's fire plan: local alarms handle small incidents, but a full alarm means evacuate, not ignore.",
    explanation: [
      "Synchronous throws propagate up the stack; async failures reject promises and must be awaited or caught. EventEmitter errors need an error listener or they throw.",
      "Centralise handling in middleware or a top-level handler to produce consistent responses. An uncaughtException leaves state unknown, so log and exit; let the supervisor restart.",
    ],
    example: ex(
      "Typed errors and one boundary",
      `class NotFoundError extends Error {
  constructor(id) {
    super("not found: " + id);
    this.name = "NotFoundError";
    this.status = 404;
  }
}

async function handler(req, res, next) {
  try {
    const user = await repo.find(req.params.id);
    if (!user) throw new NotFoundError(req.params.id);
    res.json(user);
  } catch (error) {
    next(error);   // handled in one place
  }
}

process.on("unhandledRejection", (error) => {
  console.error("unhandled rejection", error);
  process.exit(1);   // state is unknown
});`,
      "Errors carry intent; the boundary decides the response",
      "javascript"
    ),
    scenarios: [
      sc(
        "API responses",
        "Clients need consistent error bodies.",
        "A central middleware maps error types to status codes."
      ),
      sc(
        "Background jobs",
        "A retryable failure differs from a permanent one.",
        "Typed errors drive retry policy."
      ),
      sc(
        "Crashes",
        "The process exits unexpectedly.",
        "Log the cause, exit cleanly, let the supervisor restart."
      ),
    ],
    keyPoints: [
      "Handle at boundaries, not everywhere",
      "Typed errors map to behaviour",
      "uncaughtException is fatal",
    ],
    tip:
      "Never say 'swallow the error'. Say where it is caught and what the caller receives.",
  },
  {
    topic: "Graceful shutdown",
    prompt: "What does a graceful shutdown need to do before the process exits?",
    summary:
      "On SIGTERM, stop accepting new work, fail readiness, finish in-flight requests, close pools and queues, flush logs, then exit within a deadline.",
    analogy:
      "A shop closing time: stop letting new customers in, serve the ones already inside, lock up and go home.",
    explanation: [
      "The load balancer must stop routing first, so flip readiness to false and wait a moment. Then close the server, drain connections, and close database and message clients.",
      "Use a hard timeout so a stuck request cannot block the deploy forever. Handle SIGTERM and SIGINT; do not rely on SIGKILL, which gives no chance to clean up.",
    ],
    example: ex(
      "Drain, close, exit",
      `let ready = true;

process.on("SIGTERM", async () => {
  ready = false;                    // readiness probe now fails

  await new Promise((r) => setTimeout(r, 5000)); // let LB drain
  server.close(async () => {         // stop new connections
    await db.end();
    await queue.close();
    process.exit(0);
  });

  setTimeout(() => process.exit(1), 30000).unref(); // hard deadline
});`,
      "New work is refused; existing work completes",
      "javascript"
    ),
    scenarios: [
      sc(
        "Rolling deploys",
        "Pods are replaced continually.",
        "Graceful drain avoids 502s during replacement."
      ),
      sc(
        "Database migrations",
        "Long queries are running.",
        "Give in-flight work a bounded grace period."
      ),
      sc(
        "Queue workers",
        "A job is half processed.",
        "Finish or requeue the job before closing the connection."
      ),
    ],
    keyPoints: [
      "Fail readiness before closing",
      "Drain in-flight, close resources",
      "Always keep a hard timeout",
    ],
    tip:
      "Order matters: readiness, drain, close, exit. Say it in that sequence.",
    diagram: flow("Shutdown sequence", [
      ["SIGTERM", "Supervisor asks the process to stop."],
      ["Readiness", "Flip to false; stop new traffic."],
      ["Drain", "Finish in-flight requests."],
      ["Close", "End database and queue clients."],
      ["Exit", "Within a hard deadline."],
    ]),
  },
  {
    topic: "Process management",
    prompt: "What belongs to process management in production?",
    summary:
      "Process management runs Node under a supervisor that restarts crashes, forwards signals, captures logs and supports health checks and zero-downtime replacement.",
    analogy:
      "A stage manager: the actors perform, but someone must handle cues, replacements and the curtain.",
    explanation: [
      "In development you run node directly; in production use systemd, PM2, Docker with an init, or Kubernetes. The supervisor restarts failed processes and forwards SIGTERM.",
      "Combine with health and readiness endpoints, log to stdout for collection, and scale by replicas rather than by hand. One process per container is the portable default.",
    ],
    example: ex(
      "PM2 as a simple supervisor",
      `# ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: "api",
      script: "dist/server.js",
      instances: "max",
      exec_mode: "cluster",
      max_memory_restart: "512M",
      kill_timeout: 30000,
      env: { NODE_ENV: "production" },
    },
  ],
};`,
      "Restarts, clustering and memory limits in one config",
      "javascript"
    ),
    scenarios: [
      sc(
        "Crash recovery",
        "An unhandled error exits the process.",
        "The supervisor restarts it and alerts on repeated exits."
      ),
      sc(
        "Container platforms",
        "Kubernetes owns the lifecycle.",
        "Handle SIGTERM and expose readiness; do not self-daemonise."
      ),
      sc(
        "Log collection",
        "Logs must reach a central store.",
        "Write JSON to stdout and let the platform ship it."
      ),
    ],
    keyPoints: [
      "A supervisor restarts and signals",
      "Health and readiness drive routing",
      "Logs go to stdout in containers",
    ],
    tip:
      "Say 'do not daemonise in a container'. The platform is the supervisor.",
  },
];

export default lessons;
