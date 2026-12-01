import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Stack implementation",
    prompt: "How do you implement a stack, and what operations must be O(1)?",
    summary:
      "A stack is LIFO: push, pop, peek and isEmpty all operate at one end, so each is O(1).",
    analogy:
      "A stack of plates: you add and remove from the top only.",
    explanation: [
      "An array with push/pop is the simplest implementation. A linked list works too, with head insertion and removal.",
      "Track size explicitly and guard against popping an empty stack. In JS, array push/pop are amortized O(1).",
    ],
    example: ex(
      "Array-backed stack",
      `class Stack {
  #items = [];

  push(value) { this.#items.push(value); }
  pop() { return this.#items.pop(); }
  peek() { return this.#items[this.#items.length - 1]; }
  get size() { return this.#items.length; }
  isEmpty() { return this.#items.length === 0; }
}

const stack = new Stack();
stack.push(1);
stack.push(2);
stack.pop();   // 2`,
      "All core operations are O(1)"
    ),
    scenarios: [
      sc(
        "Undo",
        "The latest action is undone first.",
        "A stack matches the semantics exactly."
      ),
      sc(
        "Expression parsing",
        "Operators and parentheses nest.",
        "A stack tracks the innermost open context."
      ),
      sc(
        "DFS",
        "Explore the most recent branch first.",
        "An explicit stack replaces recursion."
      ),
    ],
    keyPoints: [
      "LIFO order",
      "Push/pop/peek are O(1)",
      "Guard empty pop and peek",
    ],
    tip:
      "Mention that a JS array already is a stack. The interview value is in knowing when LIFO is the right model.",
  },
  {
    topic: "Queue implementation",
    prompt: "How do you implement a queue, and why is array shift a trap?",
    summary:
      "A queue is FIFO: enqueue at the back and dequeue at the front; a naive array shift is O(n).",
    analogy:
      "A checkout line: the first person to arrive is served first.",
    explanation: [
      "Array `shift()` moves every remaining element, so a loop of dequeues becomes O(n²). Use a head index, a linked list, or a circular buffer.",
      "A head index keeps dequeue O(1); periodically compact or use modulo indexing to reclaim space.",
    ],
    example: ex(
      "Queue with a moving head",
      `class Queue {
  #items = [];
  #head = 0;

  enqueue(value) { this.#items.push(value); }
  dequeue() {
    if (this.#head >= this.#items.length) return undefined;
    const value = this.#items[this.#head];
    this.#items[this.#head++] = undefined;
    return value;
  }
  get size() { return this.#items.length - this.#head; }
}

const queue = new Queue();
queue.enqueue("a");
queue.enqueue("b");
queue.dequeue(); // "a"`,
      "Dequeue is O(1) because no elements move"
    ),
    scenarios: [
      sc(
        "Job queues",
        "Tasks run in arrival order.",
        "FIFO fairness requires a real queue, not a stack."
      ),
      sc(
        "BFS",
        "Visit neighbours level by level.",
        "The queue guarantees shortest paths in unweighted graphs."
      ),
      sc(
        "Buffering",
        "Streams produce faster than they consume.",
        "A bounded queue applies backpressure."
      ),
    ],
    keyPoints: [
      "FIFO order",
      "shift() is O(n) per call",
      "Use a head index or linked list",
    ],
    tip:
      "Say why shift is costly. It is a common production performance bug, not just an interview detail.",
  },
  {
    topic: "Circular queue",
    prompt: "How does a circular queue use a fixed array efficiently?",
    summary:
      "A circular queue wraps head and tail indices with modulo, reusing freed slots without shifting elements.",
    analogy:
      "Seats around a round table: after the last seat comes the first again.",
    explanation: [
      "Track head, tail and size. Enqueue writes at tail and advances `(tail + 1) % capacity`; dequeue advances head. Full and empty are distinguished by size.",
      "This is the standard bounded buffer. Overwriting depends on policy: reject, block or drop oldest.",
    ],
    example: ex(
      "Fixed-capacity ring",
      `class CircularQueue {
  constructor(capacity) {
    this.capacity = capacity;
    this.buffer = new Array(capacity);
    this.head = 0;
    this.tail = 0;
    this.size = 0;
  }

  enqueue(value) {
    if (this.size === this.capacity) return false;
    this.buffer[this.tail] = value;
    this.tail = (this.tail + 1) % this.capacity;
    this.size++;
    return true;
  }

  dequeue() {
    if (this.size === 0) return undefined;
    const value = this.buffer[this.head];
    this.head = (this.head + 1) % this.capacity;
    this.size--;
    return value;
  }
}`,
      "All operations O(1) with fixed memory"
    ),
    scenarios: [
      sc(
        "Audio buffers",
        "Producers and consumers run at different rates.",
        "A ring buffer avoids allocation during playback."
      ),
      sc(
        "Log rings",
        "Keep only the last N entries.",
        "Overwriting the oldest slot bounds memory."
      ),
      sc(
        "Kernel queues",
        "Fixed-size device queues.",
        "Modulo indices avoid shifting and fragmentation."
      ),
    ],
    keyPoints: [
      "Modulo wraps the indices",
      "Track size to distinguish full and empty",
      "Fixed memory, O(1) operations",
    ],
    tip:
      "Mention the full/empty ambiguity and how size resolves it. That is the classic implementation bug.",
  },
  {
    topic: "Deque",
    prompt: "What is a deque, and how does it support O(1) operations at both ends?",
    summary:
      "A double-ended queue allows push and pop at both front and back in O(1).",
    analogy:
      "A train with engines at both ends: passengers can board or leave from either side.",
    explanation: [
      "An array with head and tail indices, or a doubly linked list, supports both ends efficiently. Array `unshift` is still O(n), so avoid it.",
      "Deques power sliding-window maximum and 0-1 BFS, where nodes enter at one end conditionally.",
    ],
    example: ex(
      "Deque with a head index",
      `class Deque {
  #items = [];
  #head = 0;

  pushBack(v) { this.#items.push(v); }
  pushFront(v) { this.#items[--this.#head] = v; }
  popBack() { return this.#items.pop(); }
  popFront() {
    if (this.#head >= this.#items.length) return undefined;
    return this.#items[this.#head++];
  }
  get size() { return this.#items.length - this.#head; }
}`,
      "All four endpoints are O(1) amortized"
    ),
    scenarios: [
      sc(
        "Sliding window maximum",
        "Keep candidates in decreasing order at both ends.",
        "Pop from the back and evict from the front."
      ),
      sc(
        "Browser history",
        "Navigate forward and backward.",
        "Both ends are active."
      ),
      sc(
        "0-1 BFS",
        "Edges have weights 0 or 1.",
        "Push 0-weight edges to the front and 1-weight to the back."
      ),
    ],
    keyPoints: [
      "O(1) at both ends",
      "Avoid unshift/shift on arrays",
      "Core structure for monotonic queues",
    ],
    tip:
      "Name one algorithm that requires a deque. It proves the structure is a tool, not trivia.",
  },
  {
    topic: "Monotonic stack",
    prompt: "What is a monotonic stack, and what class of problems does it solve?",
    summary:
      "A monotonic stack keeps its values in sorted order while scanning, so each element is pushed and popped once, giving O(n).",
    analogy:
      "Keep only the useful candidates on a shelf, discarding anyone a stronger candidate has made irrelevant.",
    explanation: [
      "For next greater element, maintain a decreasing stack of indices; when a larger value arrives, it resolves all smaller entries.",
      "Each index is pushed once and popped once. Increasing vs decreasing order chooses between next greater and next smaller.",
    ],
    example: ex(
      "Next greater element",
      `function nextGreater(values) {
  const result = new Array(values.length).fill(-1);
  const stack = [];   // indices, values decreasing

  for (let i = 0; i < values.length; i++) {
    while (stack.length && values[stack[stack.length - 1]] < values[i]) {
      const index = stack.pop();
      result[index] = values[i];
    }
    stack.push(i);
  }
  return result;
}

nextGreater([2, 1, 2, 4, 3]); // [4, 2, 4, -1, -1]`,
      "O(n) time: each index is pushed and popped once"
    ),
    scenarios: [
      sc(
        "Stock spans",
        "Count days until a higher price.",
        "A decreasing stack resolves each day when a higher price arrives."
      ),
      sc(
        "Histogram areas",
        "Find the nearest smaller bar on both sides.",
        "Monotonic stacks compute boundaries in linear time."
      ),
      sc(
        "UI layout",
        "Compute next taller element in a list.",
        "The pattern generalises to any 'next greater' relation."
      ),
    ],
    keyPoints: [
      "Store indices, not only values",
      "Pop while the order is violated",
      "Each element enters and leaves once",
    ],
    tip:
      "Say which order (increasing or decreasing) the stack maintains. That choice encodes the problem.",
    diagram: flow("Monotonic stack", [
      ["Scan left to right", "Each element is a candidate answer for earlier ones."],
      ["Pop smaller values", "They have found their next greater element."],
      ["Record the answer", "Write the current value at the popped index."],
      ["Push current", "It becomes a candidate for the future."],
    ]),
  },
  {
    topic: "Monotonic queue",
    prompt: "How does a monotonic deque maintain the maximum of a sliding window?",
    summary:
      "Store indices in decreasing value order; remove expired indices from the front and smaller values from the back.",
    analogy:
      "Keep a ranked shortlist of candidates; when the leader leaves the window, the next best is already known.",
    explanation: [
      "The front is always the maximum of the current window. Adding a value pops all smaller values from the back because they can never be the maximum again.",
      "Each index is added and removed once, so the total is O(n), beating a heap's O(n log k).",
    ],
    example: ex(
      "Sliding window maximum",
      `function maxSlidingWindow(values, k) {
  const deque = [];   // indices, values decreasing
  const out = [];

  for (let i = 0; i < values.length; i++) {
    while (deque.length && deque[0] <= i - k) deque.shift();
    while (deque.length && values[deque[deque.length - 1]] <= values[i]) {
      deque.pop();
    }
    deque.push(i);

    if (i >= k - 1) out.push(values[deque[0]]);
  }
  return out;
}

maxSlidingWindow([1,3,-1,-3,5,3,6,7], 3);
// [3,3,5,5,6,7]`,
      "O(n) time and O(k) space"
    ),
    scenarios: [
      sc(
        "Monitoring",
        "Peak latency over the last k requests.",
        "A monotonic deque gives O(1) amortized updates."
      ),
      sc(
        "Trading",
        "Highest price in a rolling window.",
        "Avoid recomputing the max for every window."
      ),
      sc(
        "Rate limiting",
        "Track the busiest window.",
        "Order statistics over a window stay linear."
      ),
    ],
    keyPoints: [
      "Front holds the window maximum",
      "Evict expired indices from the front",
      "Pop smaller values from the back",
    ],
    tip:
      "Explain why popped values never return. That invariant is the O(n) proof.",
  },
  {
    topic: "Balanced parentheses",
    prompt: "How do you validate balanced brackets with a stack?",
    summary:
      "Push opening brackets; on a closing bracket, the top must match, and the stack must be empty at the end.",
    analogy:
      "Every closing door must close the most recently opened one, and nothing may be left open.",
    explanation: [
      "Only brackets matter; ignore other characters. A mismatch or empty-stack pop fails immediately.",
      "For multiple bracket types, push the expected closing bracket so validation is a single comparison.",
    ],
    example: ex(
      "Expected-closer stack",
      `function isBalanced(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];

  for (const char of text) {
    if (char === "(" || char === "[" || char === "{") {
      stack.push(char);
    } else if (pairs[char]) {
      if (stack.pop() !== pairs[char]) return false;
    }
  }
  return stack.length === 0;
}

isBalanced("{[()]}"); // true
isBalanced("([)]");   // false`,
      "O(n) time and O(n) space"
    ),
    scenarios: [
      sc(
        "Code editors",
        "Highlight unmatched brackets.",
        "A stack reports the exact location of the first mismatch."
      ),
      sc(
        "Template parsing",
        "Validate nested tags or braces.",
        "The same matching rule applies to HTML-like structures."
      ),
      sc(
        "Config files",
        "Reject malformed JSON early.",
        "A bracket check gives a fast pre-parse validation."
      ),
    ],
    keyPoints: [
      "Push openers, match on closers",
      "Empty at the end means balanced",
      "A mismatch fails immediately",
    ],
    tip:
      "Mention the empty-stack pop and leftover stack cases. Both are common misses.",
  },
  {
    topic: "Next greater element",
    prompt: "How do you compute the next greater element for every position in O(n)?",
    summary:
      "Scan right to left or left to right with a decreasing stack of unresolved indices; each element resolves once.",
    analogy:
      "Look down the street for the first taller building; buildings shorter than the current one do not matter.",
    explanation: [
      "Left-to-right: when a value arrives, it is the next greater for every smaller unresolved index on the stack.",
      "Right-to-left: maintain a decreasing stack and pop smaller values; the top is the next greater. The circular variant scans twice.",
    ],
    example: ex(
      "Right-to-left variant",
      `function nextGreater(values) {
  const out = new Array(values.length).fill(-1);
  const stack = [];   // indices with decreasing values

  for (let i = values.length - 1; i >= 0; i--) {
    while (stack.length && values[stack[stack.length - 1]] <= values[i]) {
      stack.pop();
    }
    if (stack.length) out[i] = values[stack[stack.length - 1]];
    stack.push(i);
  }
  return out;
}

nextGreater([2, 7, 3, 5, 4]); // [7, -1, 5, -1, -1]`,
      "Each index is pushed and popped at most once"
    ),
    scenarios: [
      sc(
        "Temperature trends",
        "Days until a warmer temperature.",
        "The next greater pattern answers it directly."
      ),
      sc(
        "UI menus",
        "Find the next taller item in a row.",
        "Stack-based resolution handles arbitrary heights."
      ),
      sc(
        "Circular arrays",
        "The search wraps around.",
        "Scan twice or use modulo to simulate the wrap."
      ),
    ],
    keyPoints: [
      "Decreasing stack of unresolved indices",
      "Current value resolves smaller entries",
      "Circular variant scans twice",
    ],
    tip:
      "Decide the stack direction before coding. Both directions work; mixing them causes index errors.",
  },
  {
    topic: "Previous smaller element",
    prompt: "How do you find the nearest smaller element to the left of each position?",
    summary:
      "Scan left to right with an increasing stack; pop larger values, and the top is the previous smaller element.",
    analogy:
      "Walk left until you find someone shorter than you; taller people in between are irrelevant.",
    explanation: [
      "An increasing stack keeps candidates that could be the previous smaller value. Popped values can never be the answer for later elements.",
      "This is the building block for largest rectangle in histogram and rainwater trapping.",
    ],
    example: ex(
      "Previous smaller index",
      `function previousSmaller(values) {
  const out = new Array(values.length).fill(-1);   // index of smaller
  const stack = [];                                 // increasing values

  for (let i = 0; i < values.length; i++) {
    while (stack.length && values[stack[stack.length - 1]] >= values[i]) {
      stack.pop();
    }
    out[i] = stack.length ? stack[stack.length - 1] : -1;
    stack.push(i);
  }
  return out;
}

previousSmaller([4, 1, 6, 2]); // [-1, -1, 1, 1]`,
      "O(n) total because each index enters and leaves once"
    ),
    scenarios: [
      sc(
        "Histogram boundaries",
        "Find the left boundary of each bar's rectangle.",
        "Previous smaller plus next smaller gives the full width."
      ),
      sc(
        "Stock spans",
        "Jump left to the last lower price.",
        "The stack avoids rescanning days."
      ),
      sc(
        "Water trapping",
        "The water level depends on the nearest taller walls.",
        "A monotonic stack computes both sides in one pass."
      ),
    ],
    keyPoints: [
      "Increasing stack",
      "Store indices to compute widths",
      "Each element enters and leaves once",
    ],
    tip:
      "Mention that next smaller is the mirror image. Learn one and derive the other by reversing the scan.",
  },
  {
    topic: "Largest rectangle in histogram",
    prompt: "How do you find the largest rectangle in a histogram in O(n)?",
    summary:
      "For each bar, the rectangle height is the bar and the width extends to the nearest smaller bars on both sides; a monotonic stack finds both in one pass.",
    analogy:
      "Each bar holds up a ceiling. The widest room it can support ends where a shorter bar appears.",
    explanation: [
      "Use an increasing stack of indices. When a shorter bar arrives, pop taller bars and compute their area using the current index as the right boundary and the new stack top as the left boundary.",
      "Append a sentinel height 0 to flush all remaining bars. Each index is pushed and popped once.",
    ],
    example: ex(
      "Monotonic stack with sentinel",
      `function largestRectangle(heights) {
  const stack = [];   // indices, increasing heights
  let best = 0;

  for (let i = 0; i <= heights.length; i++) {
    const current = i === heights.length ? 0 : heights[i];

    while (stack.length && heights[stack[stack.length - 1]] > current) {
      const height = heights[stack.pop()];
      const left = stack.length ? stack[stack.length - 1] : -1;
      best = Math.max(best, height * (i - left - 1));
    }
    stack.push(i);
  }
  return best;
}

largestRectangle([2, 1, 5, 6, 2, 3]); // 10`,
      "O(n) time and O(n) space"
    ),
    scenarios: [
      sc(
        "Dashboard layout",
        "Maximise a panel area under a skyline constraint.",
        "The stack computes each maximal rectangle."
      ),
      sc(
        "Storage planning",
        "Largest contiguous block under a height profile.",
        "The same algorithm applies to any 1D profile."
      ),
      sc(
        "Matrix sub-rectangles",
        "Find the largest rectangle of 1s in a binary matrix.",
        "Reduce each row to a histogram and reuse this solution."
      ),
    ],
    keyPoints: [
      "Width = right - left - 1",
      "Sentinel flushes the stack",
      "Reduces 2D rectangle problems to 1D",
    ],
    tip:
      "Explain the sentinel. Without it you need a separate loop and duplicate logic.",
  },
  {
    topic: "Sliding window maximum",
    prompt: "How do you return the maximum of every k-sized window in O(n)?",
    summary:
      "Maintain a deque of indices with decreasing values; the front is always the current maximum.",
    analogy:
      "A shortlist ranked by height, with expired candidates dropped off the front.",
    explanation: [
      "Remove indices outside the window from the front, and pop smaller values from the back before adding the new index.",
      "A heap takes O(n log k); the deque is O(n) because each index is added and removed once.",
    ],
    example: ex(
      "Deque of candidate maxima",
      `function maxWindow(values, k) {
  const deque = [];
  const out = [];

  for (let i = 0; i < values.length; i++) {
    if (deque[0] <= i - k) deque.shift();
    while (deque.length && values[deque[deque.length - 1]] <= values[i]) {
      deque.pop();
    }
    deque.push(i);
    if (i >= k - 1) out.push(values[deque[0]]);
  }
  return out;
}

maxWindow([1, 3, -1, -3, 5, 3, 6, 7], 3);
// [3, 3, 5, 5, 6, 7]`,
      "O(n) time and O(k) space"
    ),
    scenarios: [
      sc(
        "Latency monitoring",
        "Peak latency in the last k requests.",
        "Constant-time updates keep the metrics path cheap."
      ),
      sc(
        "Streaming analytics",
        "Max value in a rolling window.",
        "A deque avoids recomputing maxima."
      ),
      sc(
        "Game leaderboards",
        "Best score in recent matches.",
        "Expired entries are removed from the front."
      ),
    ],
    keyPoints: [
      "Deque stores indices",
      "Front is the window maximum",
      "Pop smaller values from the back",
    ],
    tip:
      "Compare with a heap: same result, better complexity. Say when the heap's simplicity is still acceptable.",
  },
  {
    topic: "Infix, postfix and prefix expressions",
    prompt: "Compare infix, postfix and prefix notation, and why postfix suits evaluation.",
    summary:
      "Infix places the operator between operands, postfix after, and prefix before; postfix needs no parentheses and evaluates left to right with a stack.",
    analogy:
      "Infix is how people write maths. Postfix is how a machine reads it: operands first, then the instruction.",
    explanation: [
      "`a + b * c` is infix. Its postfix form is `a b c * +`, and its prefix form is `+ a * b c`.",
      "Conversion from infix uses the shunting-yard algorithm, honouring precedence and associativity.",
    ],
    example: ex(
      "Shunting-yard to postfix",
      `function toPostfix(tokens) {
  const precedence = { "+": 1, "-": 1, "*": 2, "/": 2 };
  const out = [];
  const ops = [];

  for (const token of tokens) {
    if (/^\\d+$/.test(token)) out.push(token);
    else if (token === "(") ops.push(token);
    else if (token === ")") {
      while (ops.length && ops[ops.length - 1] !== "(") out.push(ops.pop());
      ops.pop();
    } else {
      while (ops.length &&
             precedence[ops[ops.length - 1]] >= precedence[token]) {
        out.push(ops.pop());
      }
      ops.push(token);
    }
  }
  while (ops.length) out.push(ops.pop());
  return out;
}

toPostfix(["a","+","b","*","c"]); // ["a","b","c","*","+"]`,
      "Parentheses are handled during conversion, not evaluation"
    ),
    scenarios: [
      sc(
        "Calculators",
        "A user types an infix expression.",
        "Convert once, then evaluate the postfix form repeatedly."
      ),
      sc(
        "Compilers",
        "Expression trees are emitted in postfix.",
        "Postfix maps directly to a stack machine."
      ),
      sc(
        "Spreadsheet formulas",
        "Operators have precedence and parentheses.",
        "Shunting-yard resolves precedence without recursion."
      ),
    ],
    keyPoints: [
      "Postfix needs no parentheses",
      "Shunting-yard converts infix",
      "Precedence and associativity drive the operator stack",
    ],
    tip:
      "Write the postfix of one example by hand before coding. It grounds every case.",
  },
  {
    topic: "Expression evaluation",
    prompt: "How do you evaluate a postfix expression, and how do you evaluate infix directly?",
    summary:
      "For postfix, push operands and apply operators to the top two; for infix, evaluate with two stacks or convert to postfix first.",
    analogy:
      "A calculator waiting for operands: numbers go on a pile, and each operator pops the last two numbers it needs.",
    explanation: [
      "Postfix evaluation is O(n) with one stack. The order matters for subtraction and division: the second popped value is the left operand.",
      "Direct infix evaluation keeps an operator stack and applies operators when precedence allows, mirroring shunting-yard.",
    ],
    example: ex(
      "Postfix evaluation",
      `function evalPostfix(tokens) {
  const stack = [];

  for (const token of tokens) {
    if (!isNaN(Number(token))) {
      stack.push(Number(token));
      continue;
    }

    const right = stack.pop();
    const left = stack.pop();

    switch (token) {
      case "+": stack.push(left + right); break;
      case "-": stack.push(left - right); break;
      case "*": stack.push(left * right); break;
      case "/": stack.push(left / right); break;
      default: throw new Error("unknown operator: " + token);
    }
  }
  return stack.pop();
}

evalPostfix(["5","1","2","+","4","*","+","3","-"]); // 14`,
      "The first pop is the right operand"
    ),
    scenarios: [
      sc(
        "Rule engines",
        "A stored postfix expression is evaluated per event.",
        "One stack and one pass keep evaluation cheap."
      ),
      sc(
        "Bytecode VMs",
        "Instructions operate on an operand stack.",
        "Postfix evaluation is the same model."
      ),
      sc(
        "Error handling",
        "Malformed expressions must be rejected.",
        "Check stack depth before every pop and require exactly one result."
      ),
    ],
    keyPoints: [
      "Operand order matters: right pops first",
      "Validate stack depth",
      "Exactly one value remains on success",
    ],
    tip:
      "Mention malformed input handling. Production evaluators must not crash on `1 +`.",
  },
];

export default lessons;
