import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Array traversal",
    prompt: "How do you traverse an array safely, and what are the common traps?",
    summary:
      "Traversal visits each index once, usually with a loop or iterator; the trap is an off-by-one or mutating the array while iterating.",
    analogy:
      "Traversal is walking down a street visiting every house once — skipping or revisiting means you lost count.",
    explanation: [
      "Use `i < n` for the half-open range and cache the length when the loop condition is expensive. Prefer for...of or map when the index is irrelevant.",
      "Deleting inside a forward loop shifts elements and skips the next one. Iterate backwards or build a new array.",
    ],
    example: ex(
      "Safe traversal patterns",
      `const items = [10, 20, 30];

let total = 0;
for (let i = 0; i < items.length; i++) total += items[i];

// remove evens without skipping elements
for (let i = items.length - 1; i >= 0; i--) {
  if (items[i] % 20 === 0) items.splice(i, 1);
}`,
      "Traverse forwards to read, backwards to delete"
    ),
    scenarios: [
      sc(
        "Report totals",
        "Every row must be aggregated once.",
        "A single pass is O(n); calling reduce repeatedly per row would be O(n²)."
      ),
      sc(
        "Bulk deletion",
        "Expired records are removed from an in-memory list.",
        "Splice from the end or filter into a new array to avoid index drift."
      ),
      sc(
        "Early exit",
        "A check stops at the first invalid item.",
        "Return inside the loop; continuing wastes work and can mask the first failure."
      ),
    ],
    keyPoints: [
      "Use half-open bounds: i < n",
      "Deleting forwards skips elements",
      "Prefer for...of when the index is unused",
    ],
    tip:
      "Mention the backward-delete pattern. It shows you have debugged real array mutations, not just textbook loops.",
  },
  {
    topic: "Insertion and deletion",
    prompt: "What is the cost of inserting and deleting in an array, and when does it matter?",
    summary:
      "Arrays have O(1) access, but insertion and deletion are O(n) because following elements shift.",
    analogy:
      "Inserting into the middle of a queue makes everyone behind you step back one place.",
    explanation: [
      "Appending at the end is O(1) amortized; inserting at index i shifts n - i elements. Deleting from the end is O(1); deleting elsewhere shifts the tail.",
      "If inserts and deletes dominate, a linked list or a hash map may fit better. If reads dominate, the array still wins.",
    ],
    example: ex(
      "Cost of edits",
      `const items = [1, 2, 3, 4, 5];

items.push(6);       // O(1) amortized
items.pop();         // O(1)

items.splice(0, 0, 0);   // insert at front: O(n)
items.splice(1, 1);      // delete near front: O(n)

// avoid repeated front inserts
const built = [];
for (let i = 0; i < 5; i++) built.push(i);
built.reverse();         // O(n) once
`,
      "End edits are cheap; middle edits shift the tail"
    ),
    scenarios: [
      sc(
        "Undo stacks",
        "Users add and remove the latest action.",
        "Push and pop at the end keep both O(1)."
      ),
      sc(
        "Leaderboards",
        "A player is inserted into a sorted top-100 list.",
        "One O(n) splice is fine for small n; a heap or tree matters for large n."
      ),
      sc(
        "Batch assembly",
        "Rows are prepended one by one to a result array.",
        "Each prepend shifts everything; push and reverse once instead."
      ),
    ],
    keyPoints: [
      "Access O(1); insert/delete O(n) except at the end",
      "Shift cost is the distance to the end",
      "Choose the structure by dominant operation",
    ],
    tip:
      "Say which end matters. 'Array insert is O(n)' is incomplete without noting that push is O(1) amortized.",
  },
  {
    topic: "Searching",
    prompt: "Compare linear and binary search, including the precondition for binary search.",
    summary:
      "Linear search checks each element in O(n); binary search halves a sorted range in O(log n).",
    analogy:
      "Linear search opens every drawer. Binary search opens the middle drawer and keeps the half that must contain the item.",
    explanation: [
      "Binary search requires a sorted (or otherwise monotonic) search space. The invariant is that the target, if present, lies inside [lo, hi].",
      "Use `mid = lo + ((hi - lo) >> 1)` to avoid overflow in fixed-width languages, and decide the boundary update carefully to avoid infinite loops.",
    ],
    example: ex(
      "Binary search with a clear invariant",
      `function binarySearch(sorted, target) {
  let lo = 0;
  let hi = sorted.length - 1;

  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
      "Searching 1,000,000 sorted items takes at most 20 comparisons"
    ),
    scenarios: [
      sc(
        "Autocomplete",
        "A list of names must be filtered by prefix.",
        "Binary search finds the first prefix match; a trie avoids repeated binary searches."
      ),
      sc(
        "Version history",
        "Find the first release where a bug appeared.",
        "Binary search over ordered versions needs only log n checks."
      ),
      sc(
        "Unsorted data",
        "A lookup runs once over arbitrary data.",
        "Sorting first costs O(n log n); a one-off lookup should stay linear."
      ),
    ],
    keyPoints: [
      "Linear O(n), binary O(log n)",
      "Binary search needs a monotonic search space",
      "Keep the invariant explicit",
    ],
    tip:
      "Mention 'first true' and 'last false' binary-search variants. Most real bugs are boundary bugs, not comparison bugs.",
    diagram: flow("Binary search halving", [
      ["Range [0, n)", "The target can only be inside this interval."],
      ["Check mid", "Compare the middle element with the target."],
      ["Discard half", "Keep the half that can still contain the target."],
      ["Repeat", "The range halves each step."],
      ["Stop", "Found, or lo > hi means absent."],
    ]),
  },
  {
    topic: "Sorting",
    prompt: "Which sorting algorithms should an engineer know, and how do you choose?",
    summary:
      "Know the trade-offs: quick sort for average speed in place, merge sort for stability and guaranteed O(n log n), heap sort for O(1) space, and counting sort for small integer ranges.",
    analogy:
      "Sorting algorithms are tools: a fast saw, a precise saw, a small saw. Match the tool to the wood and the workspace.",
    explanation: [
      "Comparison sorts cannot beat O(n log n) in the worst case. Quick sort is usually fastest but has an O(n²) worst case; merge sort guarantees O(n log n) but needs O(n) space.",
      "Non-comparison sorts such as counting or radix sort run in O(n + k) when keys are bounded integers, which is common for ages, scores and enums.",
    ],
    example: ex(
      "Built-in sort with a comparator",
      `const users = [
  { name: "Ada", age: 36 },
  { name: "Grace", age: 44 },
  { name: "Alan", age: 41 },
];

const byAge = [...users].sort((a, b) => a.age - b.age);

// stability matters: equal ages keep original order
const byName = [...users].sort((a, b) => a.name.localeCompare(b.name));

// avoid mutating shared state
// users is unchanged because we copied first`,
      "Sort a copy unless in-place mutation is intended"
    ),
    scenarios: [
      sc(
        "UI tables",
        "A table can sort by any column.",
        "Use a stable sort with a comparator; JS sort is stable in modern engines."
      ),
      sc(
        "Large datasets",
        "Sorting millions of records must fit in memory.",
        "Merge sort's predictable O(n log n) or an external sort avoids quick sort's worst case."
      ),
      sc(
        "Scores",
        "Values are integers from 0 to 100.",
        "Counting sort is O(n + 100) and beats comparison sorting."
      ),
    ],
    keyPoints: [
      "Quick average O(n log n), worst O(n²)",
      "Merge sort stable and O(n log n) with O(n) space",
      "Counting/radix for bounded integer keys",
    ],
    tip:
      "Ask whether stability and worst-case guarantees matter. That turns a memorised list into an engineering choice.",
  },
  {
    topic: "Prefix sums",
    prompt: "What is a prefix sum, and how does it answer range-sum queries in O(1)?",
    summary:
      "A prefix sum stores the running total up to each index, so sum(i..j) = prefix[j+1] - prefix[i].",
    analogy:
      "A trip odometer records total distance so far. The distance between two stops is the difference of readings.",
    explanation: [
      "Build the prefix array in O(n). Any range sum is then O(1). This trades O(n) memory for fast repeated queries.",
      "The same idea extends to counts and to 2D with inclusion–exclusion. It also powers subarray-sum problems combined with a hash map.",
    ],
    example: ex(
      "Range sums in constant time",
      `function buildPrefix(values) {
  const prefix = [0];
  for (const value of values) {
    prefix.push(prefix[prefix.length - 1] + value);
  }
  return prefix;
}

const prefix = buildPrefix([3, 1, 4, 1, 5]);
// sum of values[1..3] = 1 + 4 + 1
const range = prefix[4] - prefix[1];   // 6`,
      "Each query is O(1) after O(n) preprocessing"
    ),
    scenarios: [
      sc(
        "Analytics",
        "A dashboard shows totals for many date ranges.",
        "Precompute daily prefix sums so each range query is a subtraction."
      ),
      sc(
        "Subarray sum equals k",
        "Count how many subarrays add to a target.",
        "Store prefix sums in a map; each index looks up prefix - target."
      ),
      sc(
        "Load balancing",
        "Pick a shard weighted by capacity.",
        "Prefix weights turn a random pick into a binary search over cumulative capacity."
      ),
    ],
    keyPoints: [
      "prefix[i] = sum of the first i elements",
      "Range sum is prefix[j+1] - prefix[i]",
      "O(n) preprocessing for O(1) queries",
    ],
    tip:
      "Show the off-by-one clearly. Most prefix-sum bugs are trusting the wrong endpoint.",
    diagram: flow("Prefix sums", [
      ["Values", "[3, 1, 4, 1, 5]"],
      ["Prefix", "[0, 3, 4, 8, 9, 14]"],
      ["Query i..j", "prefix[j+1] - prefix[i]"],
      ["Example 1..3", "prefix[4] - prefix[1] = 9 - 3 = 6"],
    ]),
  },
  {
    topic: "Suffix sums",
    prompt: "What is a suffix sum, and when is it more useful than a prefix sum?",
    summary:
      "A suffix sum stores the total from each index to the end, making suffix or right-side queries O(1).",
    analogy:
      "A suffix sum is the remaining fuel at each point of a trip; a prefix sum is the fuel already burned.",
    explanation: [
      "Build from the right: suffix[i] = suffix[i+1] + a[i]. It answers sum(i..n-1) directly and is used when the right side drives the decision.",
      "Combining prefix and suffix arrays answers questions such as 'product of everything except i' without division.",
    ],
    example: ex(
      "Suffix products without division",
      `function productExceptSelf(values) {
  const n = values.length;
  const out = new Array(n).fill(1);

  let prefix = 1;
  for (let i = 0; i < n; i++) {
    out[i] = prefix;
    prefix *= values[i];
  }

  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    out[i] *= suffix;
    suffix *= values[i];
  }
  return out;
}

productExceptSelf([1, 2, 3, 4]); // [24, 12, 8, 6]`,
      "O(n) time, O(1) extra space beyond the output"
    ),
    scenarios: [
      sc(
        "Array products",
        "Compute the product of all elements except each index.",
        "Prefix and suffix passes avoid division and handle zeros."
      ),
      sc(
        "Water trapping",
        "The water above a bar depends on the tallest bar to its right.",
        "A suffix max array answers that in O(1) per index."
      ),
      sc(
        "DP direction",
        "A state depends on future values.",
        "Process from the right and store the suffix result."
      ),
    ],
    keyPoints: [
      "suffix[i] = a[i] + suffix[i+1]",
      "Answers right-side queries in O(1)",
      "Pair with prefix for both sides",
    ],
    tip:
      "Mention the product-except-self example. It shows why suffix arrays are not just a mirrored prefix exercise.",
  },
  {
    topic: "Subarrays",
    prompt: "What is a subarray, and how does it differ from a subsequence?",
    summary:
      "A subarray is a contiguous slice of an array; a subsequence keeps order but may skip elements.",
    analogy:
      "A subarray is a contiguous clip from a video. A subsequence is a highlights reel that keeps the original order.",
    explanation: [
      "There are n(n+1)/2 subarrays, so enumerating all of them is O(n²) and often needs a sliding window or prefix sums instead.",
      "Subsequence problems usually allow skipping, which makes them DP problems rather than window problems.",
    ],
    example: ex(
      "Counting and checking subarrays",
      `const values = [1, 2, 3, 4];

// all contiguous subarrays
let count = 0;
for (let start = 0; start < values.length; start++) {
  for (let end = start; end < values.length; end++) {
    count++;
  }
}
// count = n(n+1)/2 = 10

// a specific subarray is a slice
const middle = values.slice(1, 3); // [2, 3]`,
      "10 subarrays; [1, 3] is a subsequence but not a subarray"
    ),
    scenarios: [
      sc(
        "Streaming metrics",
        "Compute the max average over any fixed-length window.",
        "That is a fixed-size subarray problem; a running sum makes it O(n)."
      ),
      sc(
        "Bonus calculation",
        "Sum the best contiguous streak of days.",
        "Kadane's algorithm finds it in one pass."
      ),
      sc(
        "Text comparison",
        "Check whether two strings have a common subsequence.",
        "Subsequences allow gaps, so use DP instead of substring matching."
      ),
    ],
    keyPoints: [
      "Subarrays are contiguous; subsequences are not",
      "n(n+1)/2 total subarrays",
      "Contiguity enables windows and prefix sums",
    ],
    tip:
      "Define both terms before solving. Interviewers often use 'subarray' loosely; confirm the meaning.",
  },
  {
    topic: "Maximum subarray sum",
    prompt: "How do you find the maximum sum of a contiguous subarray?",
    summary:
      "Track a running sum; if adding the current element hurts, start a new subarray. This is Kadane's algorithm in O(n).",
    analogy:
      "Carry a baton while running. If the baton gets too heavy, drop it and start fresh from the current runner.",
    explanation: [
      "The brute force checks every start and end in O(n²). The optimal solution keeps `current = max(x, current + x)` and records the best seen.",
      "It handles all-negative arrays if best starts at the first element rather than zero. Track indices if the subarray itself is required.",
    ],
    example: ex(
      "Kadane with indices",
      `function maxSubarray(values) {
  let best = values[0];
  let current = values[0];
  let bestStart = 0, bestEnd = 0, start = 0;

  for (let i = 1; i < values.length; i++) {
    if (values[i] > current + values[i]) {
      current = values[i];
      start = i;
    } else {
      current += values[i];
    }

    if (current > best) {
      best = current;
      bestStart = start;
      bestEnd = i;
    }
  }
  return { best, bestStart, bestEnd };
}

maxSubarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]);
// { best: 6, bestStart: 3, bestEnd: 6 }`,
      "The best subarray is [4, -1, 2, 1] with sum 6"
    ),
    scenarios: [
      sc(
        "Trading",
        "Find the period with the highest cumulative profit.",
        "Kadane finds it in one pass over daily changes."
      ),
      sc(
        "Signal processing",
        "Locate the strongest continuous stretch of samples.",
        "The same recurrence works on any numeric sequence."
      ),
      sc(
        "All-negative input",
        "A window of losses must still return the least bad day.",
        "Initialise best from the first element, not from zero."
      ),
    ],
    keyPoints: [
      "current = max(x, current + x)",
      "O(n) time, O(1) space",
      "Initialise from the first element for all-negative input",
    ],
    tip:
      "Say why restarting is safe: a negative prefix can never improve a later sum. That is the proof interviewers want.",
  },
  {
    topic: "Kadane's algorithm",
    prompt: "Why does Kadane's algorithm work, and how do you adapt it to related problems?",
    summary:
      "Kadane's exploits optimal substructure: the best subarray ending at i either extends the best one ending at i-1 or starts fresh at i.",
    analogy:
      "At each step you ask: is it better to join the current streak or begin a new one? The answer depends only on the streak's sum.",
    explanation: [
      "The state is the best sum ending exactly at i. The transition is a single comparison, so the answer is the max over all states.",
      "Variants include the maximum product subarray (track both min and max because negatives flip), circular subarrays, and the maximum sum with at most one deletion.",
    ],
    example: ex(
      "Maximum product needs both ends",
      `function maxProduct(values) {
  let max = values[0];
  let min = values[0];
  let best = values[0];

  for (let i = 1; i < values.length; i++) {
    const candidates = [values[i], max * values[i], min * values[i]];
    max = Math.max(...candidates);
    min = Math.min(...candidates);
    best = Math.max(best, max);
  }
  return best;
}

maxProduct([2, 3, -2, 4]); // 6`,
      "Negatives flip sign, so the minimum can become the next maximum"
    ),
    scenarios: [
      sc(
        "Profit streaks",
        "Find the strongest run of net gains.",
        "Kadane on daily changes returns the optimal contiguous streak."
      ),
      sc(
        "Subarray product",
        "Find the maximum product subarray.",
        "Track both max and min products to survive negative values."
      ),
      sc(
        "Circular arrays",
        "A subarray may wrap around the end.",
        "Compare the normal max with total - minimum subarray."
      ),
    ],
    keyPoints: [
      "State: best sum ending at i",
      "Transition: extend or restart",
      "Products need min and max states",
    ],
    tip:
      "State the invariant before the code. Kadane is trivial to memorise and easy to break on edge cases.",
  },
  {
    topic: "Rotation",
    prompt: "How do you rotate an array by k positions, and what is the in-place trick?",
    summary:
      "Rotation shifts elements cyclically; the reversal trick achieves O(n) time and O(1) space.",
    analogy:
      "Rotating a deck of cards by k: cut the deck and put the top part underneath.",
    explanation: [
      "`k % n` handles k larger than the array. The naive shift allocates a new array; the reversal method reverse all, then reverse the two parts.",
      "For left rotation by k: reverse [0, k), reverse [k, n), then reverse the whole array. Order the steps carefully.",
    ],
    example: ex(
      "Reverse three times",
      `function rotateRight(values, k) {
  const n = values.length;
  k %= n;

  reverse(values, 0, n - 1);
  reverse(values, 0, k - 1);
  reverse(values, k, n - 1);
  return values;
}

function reverse(values, lo, hi) {
  while (lo < hi) {
    [values[lo], values[hi]] = [values[hi], values[lo]];
    lo++; hi--;
  }
}

rotateRight([1, 2, 3, 4, 5], 2); // [4, 5, 1, 2, 3]`,
      "O(n) time and O(1) space"
    ),
    scenarios: [
      sc(
        "Carousels",
        "A UI list starts from a different item each day.",
        "Rotate indices instead of copying data."
      ),
      sc(
        "Circular buffers",
        "A log wraps around a fixed array.",
        "Use a head index and modulo arithmetic rather than physically shifting."
      ),
      sc(
        "String rotation",
        "Check whether one string is a rotation of another.",
        "Contains on s + s solves it without explicit rotation."
      ),
    ],
    keyPoints: [
      "Normalise k with k % n",
      "Reversal trick is O(1) space",
      "Circular buffers avoid copying entirely",
    ],
    tip:
      "Mention the s + s trick for string rotation. It is a memorable shortcut that shows pattern recognition.",
  },
  {
    topic: "Rearrangement",
    prompt: "How do you rearrange an array in place to separate items by a condition?",
    summary:
      "Use two pointers or a partition pass to move items into groups without extra memory or reordering stability guarantees.",
    analogy:
      "A bouncer splits a queue into two lines by pointing people left or right — one pass, no new room.",
    explanation: [
      "A read pointer scans and a write pointer fills the kept section. The Dutch national flag variant handles three groups with low, mid and high pointers.",
      "In-place rearrangement usually sacrifices stability. If original order within groups matters, a new array is simpler and clearer.",
    ],
    example: ex(
      "Move zeroes to the end in place",
      `function moveZeroes(values) {
  let write = 0;

  for (let read = 0; read < values.length; read++) {
    if (values[read] !== 0) {
      [values[write], values[read]] = [values[read], values[write]];
      write++;
    }
  }
  return values;
}

moveZeroes([0, 1, 0, 3, 12]); // [1, 3, 12, 0, 0]`,
      "Non-zero order is preserved, zeroes are pushed to the end"
    ),
    scenarios: [
      sc(
        "UI filtering",
        "Pinned items must move before unpinned ones.",
        "Partition in place and keep the relative order when required."
      ),
      sc(
        "Colour sorting",
        "Three categories must be grouped.",
        "The Dutch flag partition does it in one pass with O(1) space."
      ),
      sc(
        "Validation",
        "Invalid items must be separated from valid ones.",
        "A write pointer compacts valid items while scanning once."
      ),
    ],
    keyPoints: [
      "Read pointer scans, write pointer fills",
      "Partitioning is O(n) with O(1) space",
      "Stability usually costs extra memory",
    ],
    tip:
      "Ask whether relative order matters before choosing the in-place version. That question defines the algorithm.",
  },
  {
    topic: "Frequency counting",
    prompt: "How do you count frequencies efficiently, and when is an array better than a map?",
    summary:
      "Use an array when keys are small or bounded integers and a hash map otherwise; each count is O(1) on average.",
    analogy:
      "A frequency table is a tally sheet with one row per possible answer. Too many possible rows, and you need an index instead.",
    explanation: [
      "For values in [0, k), an array of size k is faster and smaller than a map. For arbitrary strings or ids, a Map avoids a huge sparse array.",
      "Counting is often a prefix step: top-k, majority, anagrams and duplicate detection all start with counts.",
    ],
    example: ex(
      "Array vs map counting",
      `function countScores(scores) {
  const counts = new Array(101).fill(0);   // bounded 0..100
  for (const score of scores) counts[score]++;
  return counts;
}

function countWords(words) {
  const counts = new Map();
  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}`,
      "Bounded keys use an array; arbitrary keys use a Map"
    ),
    scenarios: [
      sc(
        "Analytics",
        "Count events per hour.",
        "A fixed array of 24 buckets is O(1) per event."
      ),
      sc(
        "Search ranking",
        "Count term frequency in documents.",
        "A Map over terms handles arbitrary vocabulary."
      ),
      sc(
        "Validation",
        "Detect duplicate ids in a batch.",
        "Counting or a Set answers 'seen before' in one pass."
      ),
    ],
    keyPoints: [
      "Bounded integer keys → array",
      "Arbitrary keys → hash map",
      "Counting often feeds top-k and majority problems",
    ],
    tip:
      "Choose the structure by key range. Saying 'use a hash map' for scores 0–100 misses a simpler and faster array.",
  },
  {
    topic: "Majority element",
    prompt: "How do you find an element appearing more than n/2 times in O(1) space?",
    summary:
      "Boyer–Moore voting keeps a candidate and a balance, cancelling different values; a second pass verifies.",
    analogy:
      "Pair up every supporter of one candidate with an opponent and remove the pair. Whoever is left must be the majority, if one exists.",
    explanation: [
      "The cancellation works because a true majority survives even if every other element opposes it. Counting sort or a hash map is O(n) space.",
      "The algorithm only guarantees a candidate; verify with a count unless the problem states a majority always exists.",
    ],
    example: ex(
      "Boyer–Moore voting",
      `function majorityElement(values) {
  let candidate = null;
  let balance = 0;

  for (const value of values) {
    if (balance === 0) candidate = value;
    balance += value === candidate ? 1 : -1;
  }

  // verify (skip if a majority is guaranteed)
  let count = 0;
  for (const value of values) if (value === candidate) count++;
  return count > values.length / 2 ? candidate : null;
}

majorityElement([2, 2, 1, 1, 1, 2, 2]); // 2`,
      "O(n) time, O(1) space"
    ),
    scenarios: [
      sc(
        "Election data",
        "A candidate needs more than half the votes.",
        "Voting finds the candidate in one pass with constant memory."
      ),
      sc(
        "Log analysis",
        "One error code dominates more than half the entries.",
        "Use voting to avoid a large frequency map."
      ),
      sc(
        "Streaming",
        "Data arrives and cannot be stored.",
        "The one-pass property makes voting suitable for streams."
      ),
    ],
    keyPoints: [
      "Cancellation leaves the majority candidate",
      "O(n) time, O(1) space",
      "Verify unless the majority is guaranteed",
    ],
    tip:
      "Explain the pairing intuition, then mention verification. Skipping verification is the classic mistake.",
  },
  {
    topic: "Merge intervals",
    prompt: "How do you merge overlapping intervals, and what is the complexity?",
    summary:
      "Sort by start, then sweep: extend the current interval when the next start overlaps, otherwise emit and start fresh.",
    analogy:
      "Combine overlapping meeting bookings on a calendar into the longest continuous blocks.",
    explanation: [
      "After sorting by start, overlaps are adjacent. The last emitted interval is the only one that can grow, so the sweep is O(n) after the O(n log n) sort.",
      "Decide whether touching intervals ([1,2] and [2,3]) overlap. Change the comparison to `<` or `<=` accordingly.",
    ],
    example: ex(
      "Sort then sweep",
      `function mergeIntervals(intervals) {
  if (intervals.length === 0) return [];

  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];

    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);   // overlap
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}

mergeIntervals([[1,3],[2,6],[8,10],[15,18]]);
// [[1,6],[8,10],[15,18]]`,
      "Sorting dominates: O(n log n) time"
    ),
    scenarios: [
      sc(
        "Scheduling",
        "Merge busy blocks into free windows.",
        "Sorting by start makes overlap detection local."
      ),
      sc(
        "IP ranges",
        "Collapse overlapping address ranges.",
        "The same sweep works for any totally ordered interval type."
      ),
      sc(
        "Video editing",
        "Combine overlapping clips on a timeline.",
        "Decide whether adjacent clips should merge and set the comparison accordingly."
      ),
    ],
    keyPoints: [
      "Sort by start first",
      "Only the last interval can extend",
      "Watch the inclusive vs exclusive edge",
    ],
    tip:
      "Ask whether touching endpoints count as overlap. That single detail changes correctness in real systems.",
  },
  {
    topic: "Missing and duplicate numbers",
    prompt:
      "How do you find a missing or duplicated number in a range using O(1) space?",
    summary:
      "Use the expected sum or XOR of the range and compare with the actual values; index marking finds duplicates in place.",
    analogy:
      "If a class of 30 should sum to a known total and the register is short, the difference names the missing student.",
    explanation: [
      "For one missing number from 1..n, expected sum minus actual sum gives it; XOR avoids overflow. For one duplicate, the same difference reverses.",
      "When values are in [1, n] and mutation is allowed, mark seen indices by negating or offsetting, which finds duplicates in O(n) time and O(1) space.",
    ],
    example: ex(
      "XOR for a missing number",
      `function missingNumber(values) {
  let xor = values.length;             // range is 0..n
  for (let i = 0; i < values.length; i++) {
    xor ^= i;
    xor ^= values[i];
  }
  return xor;
}

missingNumber([3, 0, 1]); // 2

function findDuplicate(values) {
  for (let i = 0; i < values.length; i++) {
    const index = Math.abs(values[i]) - 1;
    if (values[index] < 0) return index + 1;
    values[index] = -values[index];
  }
  return -1;
}`,
      "Both use O(1) extra space; the duplicate check mutates the input"
    ),
    scenarios: [
      sc(
        "Sequence gaps",
        "A batch of tickets is missing one id.",
        "Sum or XOR comparison finds it without sorting."
      ),
      sc(
        "Duplicate writes",
        "A retry wrote the same record twice.",
        "Index marking detects the duplicate in one pass when ids are bounded."
      ),
      sc(
        "Read-only input",
        "The array must not be modified.",
        "Use the XOR method or Floyd's cycle detection instead of index marking."
      ),
    ],
    keyPoints: [
      "Expected vs actual sum or XOR",
      "XOR avoids overflow",
      "Index marking needs bounded positive values",
    ],
    tip:
      "Clarify whether the input is read-only. It decides between XOR, index marking and Floyd's algorithm.",
  },
  {
    topic: "Matrix traversal",
    prompt: "How do you traverse a matrix in row-major and column-major order, and which is cache-friendly?",
    summary:
      "Row-major visits all columns of row 0, then row 1; column-major visits down a column first. Row-major matches JavaScript storage and CPU caches.",
    analogy:
      "Reading a book row by row is natural; reading down the first letter of every line is possible but slower.",
    explanation: [
      "A 2D array in JS is an array of row arrays, so iterating rows then columns follows memory layout. Reversing the order jumps between rows and misses cache lines.",
      "For neighbourhood problems, precompute row and column bounds, and use direction arrays to avoid four copy-pasted checks.",
    ],
    example: ex(
      "Row-major with direction vectors",
      `function countNeighbours(grid, row, col) {
  const directions = [[-1,0],[1,0],[0,-1],[0,1]];

  let count = 0;
  for (const [dr, dc] of directions) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r < grid.length && c >= 0 && c < grid[0].length) {
      count += grid[r][c];
    }
  }
  return count;
}`,
      "Direction arrays replace four repetitive boundary checks"
    ),
    scenarios: [
      sc(
        "Image processing",
        "Apply a filter to every pixel.",
        "Iterate rows then columns; reversing the order can double cache misses."
      ),
      sc(
        "Spreadsheets",
        "Export a grid as rows of CSV.",
        "Row-major traversal matches both storage and output order."
      ),
      sc(
        "Game boards",
        "Check neighbours of a cell.",
        "Bounds-checked direction arrays keep the logic uniform."
      ),
    ],
    keyPoints: [
      "Row-major matches JS row arrays",
      "Direction arrays reduce branching",
      "Check bounds before indexing",
    ],
    tip:
      "Mention cache locality. It explains why two O(n²) traversals can differ by a large constant.",
  },
  {
    topic: "Spiral matrix",
    prompt: "How do you traverse a matrix in spiral order?",
    summary:
      "Maintain top, bottom, left and right boundaries, shrinking each side after traversing it until the bounds cross.",
    analogy:
      "Peel an onion layer by layer: top row, right column, bottom row, left column, then move inward.",
    explanation: [
      "After each side, update the boundary and re-check that top <= bottom and left <= right. The checks prevent duplicate rows or columns on the final layer.",
      "The algorithm is O(rows × cols) time and O(1) extra space beyond the output.",
    ],
    example: ex(
      "Boundary shrinking",
      `function spiralOrder(matrix) {
  const out = [];
  if (matrix.length === 0) return out;

  let top = 0, bottom = matrix.length - 1;
  let left = 0, right = matrix[0].length - 1;

  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(matrix[top][c]);
    top++;

    for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
    right--;

    if (top <= bottom) {
      for (let c = right; c >= left; c--) out.push(matrix[bottom][c]);
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) out.push(matrix[r][left]);
      left++;
    }
  }
  return out;
}`,
      "Each cell is visited once: O(m × n)"
    ),
    scenarios: [
      sc(
        "Image scanning",
        "Read a sensor grid from the outside inward.",
        "Boundary shrinking gives a deterministic order."
      ),
      sc(
        "Matrix formatting",
        "Print a grid for a report.",
        "The same traversal works without allocating a second matrix."
      ),
      sc(
        "Layered UI",
        "Apply effects ring by ring.",
        "Stop when boundaries cross to avoid repeating the centre."
      ),
    ],
    keyPoints: [
      "Four boundaries that shrink inward",
      "Re-check bounds before the last two passes",
      "O(m × n) time",
    ],
    tip:
      "Test on a single row and a single column. Those two shapes expose missing boundary checks immediately.",
  },
  {
    topic: "2D matrix searching",
    prompt: "How do you search a sorted matrix in O(log(m × n))?",
    summary:
      "If rows are sorted and each row starts after the previous row ends, treat the matrix as one sorted array and binary search.",
    analogy:
      "The matrix is a bookshelf read left to right, top to bottom — one long sorted shelf with a line break.",
    explanation: [
      "Map a flat index to row = index / cols and col = index % cols, then run binary search over 0..rows*cols-1.",
      "If only rows and columns are individually sorted (not globally), start at the top-right corner and move left or down, which is O(m + n).",
    ],
    example: ex(
      "Two different sorted-matrix searches",
      `function searchSortedMatrix(matrix, target) {
  const rows = matrix.length, cols = matrix[0].length;
  let lo = 0, hi = rows * cols - 1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const value = matrix[Math.floor(mid / cols)][mid % cols];
    if (value === target) return true;
    if (value < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}

function searchStaircase(matrix, target) {
  let row = 0, col = matrix[0].length - 1;
  while (row < matrix.length && col >= 0) {
    if (matrix[row][col] === target) return true;
    if (matrix[row][col] > target) col--;
    else row++;
  }
  return false;
}`,
      "Globally sorted → binary search; staircase sorted → O(m+n)"
    ),
    scenarios: [
      sc(
        "Spreadsheet lookup",
        "Rows are sorted and row ranges do not overlap.",
        "Flattened binary search is O(log(mn))."
      ),
      sc(
        "Seating charts",
        "Rows and columns are sorted independently.",
        "Start at the top-right and eliminate a row or column each step."
      ),
      sc(
        "Time-series grids",
        "Each device's readings are sorted by time.",
        "Choose the staircase method because the global ordering does not hold."
      ),
    ],
    keyPoints: [
      "Global sort → flatten and binary search",
      "Independent row/column sort → staircase",
      "Know which precondition the input satisfies",
    ],
    tip:
      "State the precondition before choosing. Treating an independently sorted matrix as globally sorted is a subtle wrong answer.",
  },
];

export default lessons;
