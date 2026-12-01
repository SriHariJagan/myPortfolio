import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Time complexity",
    prompt:
      "How do you measure the time complexity of an algorithm, and why not use seconds?",
    summary:
      "Time complexity counts how the number of operations grows with input size n, ignoring machine speed and constants.",
    analogy:
      "Wall-clock time is how long one chef takes. Complexity is how the number of steps grows when the kitchen gets ten times busier.",
    explanation: [
      "Count the dominant operations — comparisons, arithmetic, memory accesses — as a function of n, then drop constants and lower-order terms.",
      "This predicts scaling: an O(n log n) sort stays practical at a million rows where O(n^2) already takes hours. Real measurements still matter for constants.",
    ],
    example: ex(
      "Two algorithms, different growth",
      `function hasDuplicateSlow(items) {
  for (let i = 0; i < items.length; i++)
    for (let j = i + 1; j < items.length; j++)
      if (items[i] === items[j]) return true;
  return false;                 // O(n^2)
}

function hasDuplicateFast(items) {
  const seen = new Set();
  for (const item of items) {
    if (seen.has(item)) return true;
    seen.add(item);
  }
  return false;                 // O(n) time, O(n) space
}`,
      "n = 10,000: quadratic does ~50M comparisons; linear does ~10,000"
    ),
    scenarios: [
      sc(
        "API pagination",
        "A list endpoint scans all rows for every page request.",
        "That is O(n) per page and O(n²) across pages; move filtering and limits into the query."
      ),
      sc(
        "Autocomplete",
        "A prefix search filters the entire catalogue on each keystroke.",
        "A trie or sorted index cuts the work to the prefix length instead of the catalogue size."
      ),
      sc(
        "Report generation",
        "A monthly report joins two arrays with nested loops.",
        "Hash one side by id and the join becomes linear."
      ),
    ],
    keyPoints: [
      "Growth rate, not seconds",
      "Drop constants and lower-order terms",
      "State both time and space",
    ],
    tip:
      "Always name n: characters in a string, nodes in a tree, rows in a table. Ambiguous n is the most common complexity mistake.",
  },
  {
    topic: "Space complexity",
    prompt:
      "What counts toward space complexity, and how do you choose between time and space?",
    summary:
      "Space complexity measures extra memory beyond the input, including call-stack frames and auxiliary data structures.",
    analogy:
      "Time is how long you work; space is how many tools you keep on the bench while working.",
    explanation: [
      "Count auxiliary memory: arrays, maps, queues and recursion depth. In-place algorithms use O(1) or O(log n) extra space.",
      "The usual trade is memory for speed: a hash map removes a nested loop but stores n entries. Say which resource is constrained.",
    ],
    example: ex(
      "Same result, different space",
      `function reverseCopy(items) {
  const out = [];
  for (let i = items.length - 1; i >= 0; i--) out.push(items[i]);
  return out;                    // O(n) extra space
}

function reverseInPlace(items) {
  let i = 0, j = items.length - 1;
  while (i < j) {
    [items[i], items[j]] = [items[j], items[i]];
    i++; j--;
  }
  return items;                  // O(1) extra space
}`,
      "reverseCopy allocates n elements; reverseInPlace allocates none"
    ),
    scenarios: [
      sc(
        "Embedded parsing",
        "A device parses a large frame with limited RAM.",
        "Stream the bytes and keep a fixed-size state instead of buffering the whole payload."
      ),
      sc(
        "Duplicate detection",
        "A log pipeline finds repeated request ids.",
        "A Set is O(n) memory; sorting in place first uses less memory but O(n log n) time."
      ),
      sc(
        "Recursion",
        "A recursive walk handles deeply nested JSON.",
        "Each frame costs memory; an explicit stack or depth cap prevents an O(n) stack blow-up."
      ),
    ],
    keyPoints: [
      "Auxiliary space excludes the input itself",
      "Recursion depth counts as space",
      "State the trade-off explicitly",
    ],
    tip:
      "Interviewers often ask 'can you do it in O(1) space?'. Keep an in-place variant in mind for array and string problems.",
  },
  {
    topic: "Big O notation",
    prompt: "What does Big O describe, and what are the common growth classes?",
    summary:
      "Big O is an asymptotic upper bound: it describes how work grows at most as n becomes large.",
    analogy:
      "Big O is a speed-limit sign. It promises you will not exceed that growth; it does not promise you will drive at it.",
    explanation: [
      "O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ) < O(n!). Constants and smaller terms are dropped because growth dominates at scale.",
      "Big O describes an upper bound, not the exact cost. An O(n) algorithm can beat an O(1) one for small n because of constants and cache behaviour.",
    ],
    example: ex(
      "Reading the growth classes",
      `const get = (items, i) => items[i];         // O(1)

function binarySearch(sorted, target) {       // O(log n)
  let lo = 0, hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

function allPairs(items) {                    // O(n^2)
  const out = [];
  for (const a of items) for (const b of items) out.push([a, b]);
  return out;
}`,
      "Growth order: 1, log n, n, n log n, n²"
    ),
    scenarios: [
      sc(
        "Database queries",
        "A query scans a table for each row in a result set.",
        "That pattern is O(n²); an index or a join turns it into O(n log n) or O(n)."
      ),
      sc(
        "Caching",
        "A repeated computation runs on every request.",
        "Memoisation moves the cost from O(n) per call to O(1) after the first, using O(n) memory."
      ),
      sc(
        "Small inputs",
        "A linear scan is chosen over a more complex O(log n) structure.",
        "For very small n constants dominate; complexity matters as n grows."
      ),
    ],
    keyPoints: [
      "Big O is an upper bound on growth",
      "Know the standard ordering by heart",
      "Constants matter for small inputs",
    ],
    tip:
      "When asked for complexity, give the tightest obvious bound and justify it with the loop or recurrence. Do not guess.",
  },
  {
    topic: "Big Omega notation",
    prompt: "What does Big Omega describe, and how does it differ from Big O?",
    summary:
      "Big Omega is an asymptotic lower bound: the algorithm needs at least this much growth in the worst relevant model.",
    analogy:
      "Big O is a ceiling; Big Omega is a floor. The truth lives between them.",
    explanation: [
      "Ω(g(n)) means the runtime grows at least as fast as g(n) beyond some n. It is used to prove inherent limits, such as comparison sorting requiring Ω(n log n).",
      "Big O alone can be loose: an algorithm that is O(n²) may also be O(n³). Omega states what cannot be avoided.",
    ],
    example: ex(
      "A lower bound you cannot dodge",
      `// Any comparison sort must make at least
// Omega(n log n) comparisons in the worst case.

// A linear scan must read every element in the
// worst case, so it is Omega(n).
function contains(items, target) {
  for (const item of items) {
    if (item === target) return true;
  }
  return false;
}`,
      "contains is Omega(n) and O(n): the bound is tight"
    ),
    scenarios: [
      sc(
        "Algorithm selection",
        "A team wants a sort faster than O(n log n) for arbitrary data.",
        "That is impossible with comparisons; use counting or radix sort when keys have a small range."
      ),
      sc(
        "Search",
        "A search must inspect every item when the array is unsorted.",
        "That Omega(n) motivates sorting once or building an index."
      ),
      sc(
        "Interview proof",
        "A candidate claims an O(1) general duplicate check.",
        "With arbitrary values it needs at least Omega(n) reads, so the claim is impossible."
      ),
    ],
    keyPoints: [
      "Omega is a lower bound",
      "Used to prove inherent limits",
      "O and Omega together can establish Theta",
    ],
    tip:
      "The comparison-sort lower bound is the canonical example. Use it when asked why you cannot beat O(n log n) generally.",
  },
  {
    topic: "Big Theta notation",
    prompt: "What does Big Theta mean, and when can you claim it?",
    summary:
      "Big Theta is a tight bound: the runtime grows both at most and at least like g(n).",
    analogy:
      "Theta is a fitted lid — it neither sits far above nor far below the pot.",
    explanation: [
      "Theta(g(n)) means the function is both O(g(n)) and Ω(g(n)). For linear scans over n elements, Theta(n) is the honest description.",
      "In practice people say O when they mean Theta. Being precise matters when the bound is loose, such as claiming O(n²) for an algorithm that is actually O(n).",
    ],
    example: ex(
      "A tight bound",
      `function sum(items) {
  let total = 0;
  for (const item of items) total += item;
  return total;
}

// Best case:  n operations
// Worst case: n operations
// Therefore:  Theta(n)` ,
      "Theta(n) time, Theta(1) extra space"
    ),
    scenarios: [
      sc(
        "Capacity planning",
        "A nightly job is Theta(n) in rows.",
        "Doubling rows doubles runtime, which makes the estimate predictable."
      ),
      sc(
        "Algorithm comparison",
        "Two sorts are both Theta(n log n).",
        "Choose on constants, memory and stability rather than asymptotic growth."
      ),
      sc(
        "Reviews",
        "Someone writes O(n²) for a hash-map solution.",
        "That bound is true but useless; Theta(n) average is the useful statement."
      ),
    ],
    keyPoints: [
      "Theta = O and Omega together",
      "The tightest correct bound is the most useful",
      "Say average or worst case when they differ",
    ],
    tip:
      "If the best and worst cases match, Theta is safe. If they differ, state the case explicitly.",
  },
  {
    topic: "Best-case complexity",
    prompt: "What is best-case complexity, and why is it rarely the headline number?",
    summary:
      "Best-case complexity is the minimum work over all inputs of size n, usually achieved by a lucky early exit.",
    analogy:
      "Best case is finding your keys in the first pocket. Nice, but not how you plan the morning.",
    explanation: [
      "Linear search finds the target at index 0 in O(1), yet nobody calls search O(1). Best case is useful for understanding lower bounds, not for guarantees.",
      "Best case still matters when the common input is close to it, such as a nearly sorted array with insertion sort.",
    ],
    example: ex(
      "Best case is a lucky hit",
      `function linearSearch(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) return i;   // O(1) if i === 0
  }
  return -1;
}

// best:    O(1)   target at index 0
// worst:   O(n)   target absent
// average: O(n)   uniformly random position`,
      "Best case O(1) does not make the algorithm O(1)"
    ),
    scenarios: [
      sc(
        "Nearly sorted data",
        "A stream arrives almost in order.",
        "Insertion sort is close to O(n) in that best case, which is why it is used for small or nearly sorted inputs."
      ),
      sc(
        "Early exit",
        "A validation loop stops at the first invalid field.",
        "The best case is fast, but the worst case still inspects every field."
      ),
      sc(
        "SLA planning",
        "A service is benchmarked on warm caches.",
        "That is close to the best case; capacity planning needs the average and worst case."
      ),
    ],
    keyPoints: [
      "Best case is the minimum over inputs",
      "Useful for lower bounds and lucky inputs",
      "Never quote it as the guarantee",
    ],
    tip:
      "Mention best case only after stating worst and average, and never let it replace the answer.",
  },
  {
    topic: "Average-case complexity",
    prompt: "How is average-case complexity defined, and why does it need assumptions?",
    summary:
      "Average case is the expected cost over a specified input distribution, usually uniform random.",
    analogy:
      "Average case is the expected commute. It depends on the traffic pattern you assume, so the assumption is part of the answer.",
    explanation: [
      "Hash tables are O(1) average because keys distribute across buckets; with a bad hash or adversarial keys the worst case is O(n).",
      "Quick sort is O(n log n) average with random pivots, but O(n²) worst-case. State the distribution when you use average bounds.",
    ],
    example: ex(
      "Average hash lookup",
      `function findPairSum(items, target) {
  const seen = new Map();

  for (const item of items) {
    if (seen.has(target - item)) return true;
    seen.set(item, true);
  }
  return false;
}

// average: O(n) with a good hash distribution
// worst:   O(n^2) if every key collides`,
      "Average O(n) relies on the hash function spreading keys"
    ),
    scenarios: [
      sc(
        "Hash maps",
        "A service stores sessions by token in a map.",
        "Average lookup is O(1); a weak hash or hostile keys degrade it, so cap and randomise."
      ),
      sc(
        "Quick sort",
        "Pivots are chosen as the first element.",
        "Random or median-of-three pivots keep the expected case O(n log n)."
      ),
      sc(
        "Caching",
        "Hit ratio assumptions drive a cache size estimate.",
        "The average is only as good as the measured traffic distribution."
      ),
    ],
    keyPoints: [
      "Average needs a stated input distribution",
      "Hash tables are O(1) average, O(n) worst",
      "Quick sort is O(n log n) average, O(n²) worst",
    ],
    tip:
      "Say 'average' and immediately name the assumption. Unqualified average claims sound naive.",
  },
  {
    topic: "Worst-case complexity",
    prompt: "Why is worst-case complexity the default guarantee?",
    summary:
      "Worst case is the maximum work over inputs of size n — the bound you promise when latency or safety matters.",
    analogy:
      "Worst case is planning for the storm, not the sunny day. Systems are judged on their bad days.",
    explanation: [
      "Worst case protects against adversarial input, which matters for public APIs and real-time systems. A hash table that is O(1) average can be forced to O(n).",
      "Some structures trade worst-case guarantees for average speed. Know which one your system actually relies on.",
    ],
    example: ex(
      "Worst case with a bad pivot",
      `function quickSort(items) {
  if (items.length <= 1) return items;

  const [pivot, ...rest] = items;             // first element
  const left = rest.filter((x) => x < pivot);
  const right = rest.filter((x) => x >= pivot);

  return [...quickSort(left), pivot, ...quickSort(right)];
}

// average: O(n log n)
// worst:   O(n^2) when the input is already sorted`,
      "Random pivots or median-of-three reduce the worst-case risk"
    ),
    scenarios: [
      sc(
        "Public endpoints",
        "An attacker sends crafted keys to collide a hash map.",
        "Randomised hashing and collision limits keep worst-case behaviour controlled."
      ),
      sc(
        "Real-time systems",
        "A sensor loop must finish within a deadline.",
        "Use structures with predictable worst case; average speed is not enough."
      ),
      sc(
        "Sorting user data",
        "Input often arrives sorted, the worst case for naive quick sort.",
        "Shuffle or choose a better pivot to avoid O(n²) on real traffic."
      ),
    ],
    keyPoints: [
      "Worst case is the safe guarantee",
      "Adversarial input can target average-case structures",
      "Know the worst case before shipping",
    ],
    tip:
      "Default to worst case unless the interviewer asks about average. Then name the distribution.",
  },
  {
    topic: "Amortized analysis",
    prompt: "What is amortized complexity, and why is a dynamic array push O(1) amortized?",
    summary:
      "Amortized analysis averages the cost of a sequence of operations, so an occasional expensive resize is spread across many cheap ones.",
    analogy:
      "A bus ticket costs more on the day you buy a monthly pass, but the average per ride is low.",
    explanation: [
      "A dynamic array doubles capacity when full. Resizing copies n elements, but it happens after n/2 pushes, so the total for n pushes stays O(n).",
      "Amortized is not average: it is a worst-case guarantee over a sequence. A single operation can still be O(n).",
    ],
    example: ex(
      "Doubling makes push O(1) amortized",
      `function push(arr, value) {
  if (arr.length === arr.capacity) {
    arr.capacity = arr.capacity === 0 ? 1 : arr.capacity * 2;
    const next = new Array(arr.capacity);
    for (let i = 0; i < arr.length; i++) next[i] = arr[i];
    arr.data = next;
  }
  arr.data[arr.length++] = value;
}

// n pushes copy at most 1 + 2 + 4 + ... + n < 2n elements
// total O(n) → O(1) amortized per push`,
      "Total copies across n pushes stay under 2n"
    ),
    scenarios: [
      sc(
        "Log buffers",
        "An in-memory log grows as lines are appended.",
        "Geometric growth keeps append cheap; a fixed increment makes every append O(n)."
      ),
      sc(
        "Hash tables",
        "A map must rehash when the load factor rises.",
        "Doubling with a load-factor threshold keeps inserts amortized O(1)."
      ),
      sc(
        "Batch jobs",
        "A worker occasionally flushes a large batch.",
        "The per-item amortized cost is fine; the p99 latency spike still needs monitoring."
      ),
    ],
    keyPoints: [
      "Amortized = total cost over a sequence",
      "Doubling gives O(1) amortized push",
      "A single operation can still be expensive",
    ],
    tip:
      "Distinguish amortized from average: amortized needs no input distribution. That is the point interviewers test.",
    diagram: flow("Why doubling works", [
      ["Push until full", "Appends are O(1) while capacity remains."],
      ["Resize to 2x", "Copy the current n elements once."],
      ["Keep pushing", "The next resize happens after another n pushes."],
      ["Total copies", "1 + 2 + 4 + … + n < 2n."],
      ["Amortized", "O(n) total for n pushes → O(1) each."],
    ]),
  },
  {
    topic: "Recurrence relations",
    prompt: "How do you set up and solve a recurrence for a recursive algorithm?",
    summary:
      "A recurrence expresses T(n) in terms of smaller inputs; solving it gives the complexity of the recursion.",
    analogy:
      "A recurrence is a recipe that says 'this dish takes one step plus the same dish with fewer ingredients'.",
    explanation: [
      "Write the cost of the current call plus the cost of recursive calls: merge sort is T(n) = 2T(n/2) + O(n). The base case anchors the recursion.",
      "Solve by expanding the tree, substitution or the Master theorem. The recursion tree shows total work per level.",
    ],
    example: ex(
      "Merge sort recurrence",
      `function mergeSort(items) {
  if (items.length <= 1) return items;

  const mid = items.length >> 1;
  const left = mergeSort(items.slice(0, mid));   // T(n/2)
  const right = mergeSort(items.slice(mid));     // T(n/2)
  return merge(left, right);                     // O(n)
}

// T(n) = 2T(n/2) + O(n)
// Each level does O(n) work across all calls
// Number of levels = log2(n)
// Total = O(n log n)`,
      "T(n) = 2T(n/2) + O(n) → O(n log n)"
    ),
    scenarios: [
      sc(
        "Divide and conquer",
        "A search splits the array in half and recurses once.",
        "T(n) = T(n/2) + O(1) solves to O(log n)."
      ),
      sc(
        "Tree traversal",
        "A walk visits both children and does O(1) work per node.",
        "T(n) = 2T(n/2) + O(1) gives O(n) total visits."
      ),
      sc(
        "Nested recursion",
        "A naive Fibonacci calls itself twice with n-1.",
        "T(n) = 2T(n-1) + O(1) explodes to O(2ⁿ); memoisation collapses it to O(n)."
      ),
    ],
    keyPoints: [
      "Cost now + cost of recursive calls",
      "Include the work done outside the calls",
      "The recursion tree exposes the total per level",
    ],
    tip:
      "Write the recurrence before solving it. Interviewers grade the modelling as much as the final bound.",
    diagram: flow("Reading a recursion tree", [
      ["Root", "Cost O(n) for the current call."],
      ["Level 1", "Two calls, each O(n/2), total O(n)."],
      ["Level k", "2^k calls of size n/2^k, total O(n)."],
      ["Depth", "log2(n) levels before the base case."],
      ["Total", "O(n) per level × O(log n) levels."],
    ]),
  },
  {
    topic: "Master theorem",
    prompt: "How does the Master theorem solve divide-and-conquer recurrences?",
    summary:
      "For T(n) = aT(n/b) + f(n), compare f(n) with n^(log_b a) to pick one of three cases.",
    analogy:
      "The theorem asks which is heavier: the work at the leaves, the work at the root, or the work spread evenly across levels.",
    explanation: [
      "Case 1: f(n) is smaller than n^(log_b a), so leaves dominate → Theta(n^(log_b a)). Case 2: they match → Theta(n^(log_b a) · log n). Case 3: f(n) is larger and regular → Theta(f(n)).",
      "Merge sort has a = 2, b = 2, f(n) = n. Since n^(log_2 2) = n, case 2 applies → O(n log n).",
    ],
    example: ex(
      "Applying all three cases",
      `// Case 1: T(n) = 8T(n/2) + n
// n^(log2 8) = n^3, f(n)=n is smaller -> O(n^3)

// Case 2: merge sort T(n) = 2T(n/2) + n
// n^(log2 2) = n, f(n)=n matches -> O(n log n)

// Case 3: T(n) = 2T(n/2) + n^2
// n^(log2 2) = n, f(n)=n^2 is larger -> O(n^2)

function binarySearchRec(sorted, target, lo = 0, hi = sorted.length - 1) {
  if (lo > hi) return -1;
  const mid = (lo + hi) >> 1;
  if (sorted[mid] === target) return mid;
  return sorted[mid] < target
    ? binarySearchRec(sorted, target, mid + 1, hi)
    : binarySearchRec(sorted, target, lo, mid - 1);
}
// T(n) = T(n/2) + O(1) -> O(log n)`,
      "Compare f(n) with n^(log_b a) first"
    ),
    scenarios: [
      sc(
        "Sorting",
        "A merge sort splits into two halves and merges linearly.",
        "Case 2 confirms O(n log n) without expanding the tree by hand."
      ),
      sc(
        "Matrix multiplication",
        "A naive divide-and-conquer multiplies 8 submatrices of size n/2.",
        "Case 1 gives O(n³), matching the triple loop."
      ),
      sc(
        "Binary search",
        "Each step halves the range and does constant work.",
        "The recurrence reduces to O(log n), consistent with the theorem's degenerate case."
      ),
    ],
    keyPoints: [
      "Identify a, b and f(n)",
      "Compare f(n) with n^(log_b a)",
      "State which case applies",
    ],
    tip:
      "Recite the comparison rather than the three formulas. It shows understanding and survives memory slips.",
    diagram: flow("Three Master theorem cases", [
      ["Compute p = log_b a", "The growth of the recursive leaves."],
      ["Compare f(n) to n^p", "The work done at each node."],
      ["Case 1: f smaller", "Leaves dominate → Theta(n^p)."],
      ["Case 2: f equal", "Each level is equal → Theta(n^p log n)."],
      ["Case 3: f larger", "Root dominates → Theta(f(n))."],
    ]),
  },
  {
    topic: "Complexity of nested loops",
    prompt: "How do you analyse nested loops, including triangular inner loops?",
    summary:
      "Multiply the bounds for independent loops; for a triangular inner loop, sum the iterations, which is quadratic but with half the constant.",
    analogy:
      "Two full loops are a grid of n×n cells. A triangular loop is only the cells on one side of the diagonal.",
    explanation: [
      "`for i in 0..n` containing `for j in 0..n` is O(n²). If the inner loop starts at i, the count is n(n+1)/2, still O(n²).",
      "Dropping to O(n log n) usually requires the inner work to shrink geometrically or to be replaced by a lookup.",
    ],
    example: ex(
      "Four loop shapes",
      `for (let i = 0; i < n; i++) sum += i;              // O(n)

for (let i = 0; i < n; i++)
  for (let j = 0; j < n; j++) sum += i * j;         // O(n^2)

for (let i = 0; i < n; i++)
  for (let j = i; j < n; j++) sum += i + j;         // O(n^2), half the pairs

for (let i = 1; i < n; i *= 2) sum += i;            // O(log n)`,
      "Triangular loops are still quadratic for large n"
    ),
    scenarios: [
      sc(
        "Duplicate checks",
        "Two nested loops compare every pair.",
        "That is O(n²); a Set turns it into one pass."
      ),
      sc(
        "Window scans",
        "A fixed window of size k is summed fresh for each position.",
        "Recomputing is O(nk); a running sum makes it O(n)."
      ),
      sc(
        "Matrix operations",
        "Two independent loops over rows and columns.",
        "Sequential loops are O(n + m); nesting them would be O(nm)."
      ),
    ],
    keyPoints: [
      "Multiply independent bounds",
      "Sum iterations for dependent bounds",
      "Halving the constant does not change the class",
    ],
    tip:
      "Write the iteration count as a sum before simplifying. It prevents the classic mistake of treating a triangular loop as linear.",
  },
  {
    topic: "Complexity of recursive algorithms",
    prompt: "How do you compute the complexity of a recursive function?",
    summary:
      "Count the calls at each level and multiply by the work per call; the depth and branching decide the growth.",
    analogy:
      "Each recursive call is a new branch. The cost is the number of branches times the work done at each node.",
    explanation: [
      "One recursive call reduces the input (binary search → O(log n)). Two calls on half the input give O(n log n) if merging is linear, or O(n) if work per node is constant.",
      "Two calls on n-1 branch exponentially. Memoisation or dynamic programming collapses repeated subproblems into polynomial time.",
    ],
    example: ex(
      "Linear, logarithmic and exponential recursion",
      `function factorial(n) {                 // O(n) calls
  return n <= 1 ? 1 : n * factorial(n - 1);
}

function binarySearch(sorted, target, lo = 0, hi = sorted.length - 1) {
  if (lo > hi) return -1;                // O(log n) calls
  const mid = (lo + hi) >> 1;
  if (sorted[mid] === target) return mid;
  return sorted[mid] < target
    ? binarySearch(sorted, target, mid + 1, hi)
    : binarySearch(sorted, target, lo, mid - 1);
}

function fib(n) {                        // O(2^n) calls
  return n <= 1 ? n : fib(n - 1) + fib(n - 2);
}`,
      "factorial O(n), binary search O(log n), naive fib O(2ⁿ)"
    ),
    scenarios: [
      sc(
        "Tree traversal",
        "Every node is visited once with O(1) work.",
        "Total is O(n) even though the recurrence branches."
      ),
      sc(
        "Naive Fibonacci",
        "The same subproblems are recomputed many times.",
        "Memoisation reduces 2ⁿ calls to n states."
      ),
      sc(
        "Backtracking",
        "Every position branches into several choices.",
        "Cost is the size of the search tree, often exponential; pruning is the only way down."
      ),
    ],
    keyPoints: [
      "Count calls per level × work per call",
      "Branching factor and depth decide growth",
      "Repeated subproblems signal DP",
    ],
    tip:
      "Draw two levels of the recursion tree. If the second level repeats states, say memoisation immediately.",
  },
];

export default lessons;
