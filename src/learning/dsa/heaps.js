import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Min heap",
    prompt: "What is a min heap, and what guarantees does it provide?",
    summary:
      "A min heap is a complete binary tree where every parent is smaller than its children, so the minimum is always at the root.",
    analogy:
      "A company where every manager earns less than their reports; the lowest earner is always the CEO.",
    explanation: [
      "Because the tree is complete, it is stored in an array: children of i are 2i+1 and 2i+2. The root is the minimum but the rest is only partially ordered.",
      "Peek is O(1); push and pop are O(log n). It is the right structure when you repeatedly need the smallest item.",
    ],
    example: ex(
      "Array-backed min heap",
      `class MinHeap {
  constructor() { this.data = []; }

  peek() { return this.data[0]; }

  push(value) {
    this.data.push(value);
    let i = this.data.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.data[parent] <= this.data[i]) break;
      [this.data[parent], this.data[i]] = [this.data[i], this.data[parent]];
      i = parent;
    }
  }

  get size() { return this.data.length; }
}

const heap = new MinHeap();
heap.push(5); heap.push(1); heap.push(3);
heap.peek(); // 1`,
      "Peek is O(1); push is O(log n)"
    ),
    scenarios: [
      sc(
        "Task scheduling",
        "Always run the earliest deadline first.",
        "A min heap keyed by deadline gives the next task in O(1)."
      ),
      sc(
        "Dijkstra",
        "Extract the closest unvisited node.",
        "A min heap keeps the frontier ordered."
      ),
      sc(
        "Rate limiting",
        "Evict the smallest remaining budget.",
        "Heap order exposes the minimum immediately."
      ),
    ],
    keyPoints: [
      "Parent ≤ children",
      "Root is the minimum",
      "Stored compactly in an array",
    ],
    tip:
      "Say explicitly that the heap is only partially ordered. Assuming full sorting is the common misunderstanding.",
  },
  {
    topic: "Max heap",
    prompt: "What is a max heap, and how does it relate to a min heap?",
    summary:
      "A max heap keeps every parent greater than its children, so the maximum is at the root; it is a min heap with the comparison reversed.",
    analogy:
      "A tournament bracket where the strongest player always sits at the top.",
    explanation: [
      "All operations mirror the min heap with `>` instead of `<`. JavaScript has no built-in heap, so libraries or a custom class are required.",
      "For top-k smallest, a max heap of size k is often the efficient choice because it evicts the current worst candidate.",
    ],
    example: ex(
      "Comparison is the only difference",
      `class MaxHeap {
  constructor() { this.data = []; }

  push(value) {
    this.data.push(value);
    let i = this.data.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.data[parent] >= this.data[i]) break;   // reversed
      [this.data[parent], this.data[i]] = [this.data[i], this.data[parent]];
      i = parent;
    }
  }

  peek() { return this.data[0]; }
}

const heap = new MaxHeap();
heap.push(5); heap.push(1); heap.push(9);
heap.peek(); // 9`,
      "Same structure; only the comparison flips"
    ),
    scenarios: [
      sc(
        "Top scores",
        "Show the highest score first.",
        "A max heap keeps the leader at the root."
      ),
      sc(
        "Resource limits",
        "Find the largest memory consumer.",
        "Max heap exposes the worst offender."
      ),
      sc(
        "Top-k smallest",
        "Keep the k smallest seen.",
        "A max heap of size k evicts the largest, which is the one to drop."
      ),
    ],
    keyPoints: [
      "Parent ≥ children",
      "Root is the maximum",
      "Mirror of min heap comparisons",
    ],
    tip:
      "Mention the inverted-heap trick: store negatives in a min heap to simulate a max heap without a second class.",
  },
  {
    topic: "Heap insertion",
    prompt: "How does insertion maintain the heap property?",
    summary:
      "Append at the end, then bubble up while the parent violates the heap order, which is O(log n).",
    analogy:
      "A new employee joins at the bottom and gets promoted until they are no worse than their manager.",
    explanation: [
      "Appending preserves the complete-tree shape. Each swap moves the value one level up, so at most log n swaps occur.",
      "For a min heap, swap while the new value is smaller than its parent. Duplicate values need a consistent comparison to keep stability irrelevant.",
    ],
    example: ex(
      "Bubble up",
      `function push(heap, value) {
  heap.push(value);
  let i = heap.length - 1;

  while (i > 0) {
    const parent = (i - 1) >> 1;
    if (heap[parent] <= heap[i]) break;
    [heap[parent], heap[i]] = [heap[i], heap[parent]];
    i = parent;
  }
}

const heap = [];
push(heap, 5);
push(heap, 2);
push(heap, 8);
push(heap, 1);
// heap[0] === 1`,
      "At most log n swaps"
    ),
    scenarios: [
      sc(
        "Event queues",
        "Insert new timers while others are pending.",
        "Logarithmic insertion keeps the next event available."
      ),
      sc(
        "Streaming top-k",
        "Add each new sample to a bounded heap.",
        "Push then pop keeps size k."
      ),
      sc(
        "Prim's algorithm",
        "Add newly reachable edges.",
        "Heap insertion keeps the frontier ordered."
      ),
    ],
    keyPoints: [
      "Append, then bubble up",
      "Only the path to the root changes",
      "O(log n) per insertion",
    ],
    tip:
      "Draw the array indices. Parent/child arithmetic is where implementation bugs live.",
  },
  {
    topic: "Heap deletion",
    prompt: "How do you remove the root of a heap?",
    summary:
      "Swap the root with the last element, remove the last, then bubble down while a child violates the order.",
    analogy:
      "The top performer leaves; the last person moves to the top and is demoted until the ranking is consistent.",
    explanation: [
      "Removing the last element preserves the complete shape. Bubble-down compares the new root with the smaller (min heap) or larger (max heap) child.",
      "Each level does O(1) work, so extraction is O(log n).",
    ],
    example: ex(
      "Extract the minimum",
      `function pop(heap) {
  const top = heap[0];
  const last = heap.pop();
  if (heap.length === 0) return top;

  heap[0] = last;
  let i = 0;
  while (true) {
    const left = i * 2 + 1;
    const right = left + 1;
    let smallest = i;

    if (left < heap.length && heap[left] < heap[smallest]) smallest = left;
    if (right < heap.length && heap[right] < heap[smallest]) smallest = right;
    if (smallest === i) break;

    [heap[i], heap[smallest]] = [heap[smallest], heap[i]];
    i = smallest;
  }
  return top;
}`,
      "O(log n) per extraction"
    ),
    scenarios: [
      sc(
        "Priority queues",
        "Pop the highest-priority task.",
        "Extraction keeps the heap valid for the next task."
      ),
      sc(
        "Dijkstra",
        "Remove the nearest node.",
        "Each edge may trigger a push, so extraction cost matters."
      ),
      sc(
        "Median stream",
        "Rebalance two heaps after moving the root.",
        "Deletion must preserve both heap shapes."
      ),
    ],
    keyPoints: [
      "Swap with the last, then remove",
      "Bubble down with the better child",
      "O(log n) per removal",
    ],
    tip:
      "Choose the smaller child in a min heap, not the left child. Picking wrong breaks the heap silently.",
  },
  {
    topic: "Heapify",
    prompt: "What is heapify, and why is building a heap O(n) rather than O(n log n)?",
    summary:
      "Heapify sifts nodes down from the last parent to the root; most nodes are near the bottom and move very little, so the total is O(n).",
    analogy:
      "Most employees need only a small demotion; few are near the top, so the total shuffling is linear.",
    explanation: [
      "Sift-down cost is proportional to height. Summing over all nodes gives n/2·1 + n/4·2 + … which converges to O(n).",
      "Inserting n elements one by one costs O(n log n). Bottom-up heapify is strictly better when the array is already available.",
    ],
    example: ex(
      "Bottom-up heapify",
      `function heapify(values) {
  const heap = [...values];

  function siftDown(i) {
    while (true) {
      const left = i * 2 + 1;
      const right = left + 1;
      let smallest = i;

      if (left < heap.length && heap[left] < heap[smallest]) smallest = left;
      if (right < heap.length && heap[right] < heap[smallest]) smallest = right;
      if (smallest === i) break;

      [heap[i], heap[smallest]] = [heap[smallest], heap[i]];
      i = smallest;
    }
  }

  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) siftDown(i);
  return heap;
}

heapify([9, 4, 7, 1, 2]); // root becomes 1`,
      "O(n) build instead of O(n log n)"
    ),
    scenarios: [
      sc(
        "Batch scheduling",
        "A full list of jobs is known upfront.",
        "Heapify the list once instead of inserting one by one."
      ),
      sc(
        "Top-k from a large array",
        "Build a heap of the first k elements.",
        "Linear build plus O(n log k) scanning beats full sorting."
      ),
      sc(
        "Streaming fallback",
        "New items keep arriving.",
        "Heapify the initial batch, then push incrementally."
      ),
    ],
    keyPoints: [
      "Start from the last parent",
      "Sift down, not up",
      "Linear build is a real asymptotic win",
    ],
    tip:
      "Be ready to justify O(n). Saying 'it just is' invites the follow-up.",
    diagram: flow("Why heapify is linear", [
      ["Leaves", "n/2 nodes need zero work."],
      ["One level up", "n/4 nodes move at most 1 step."],
      ["Two levels up", "n/8 nodes move at most 2 steps."],
      ["Sum", "n/2 + n/4·2 + n/8·3 + … = O(n)."],
    ]),
  },
  {
    topic: "Heap sort",
    prompt: "How does heap sort work, and what are its trade-offs?",
    summary:
      "Build a max heap, repeatedly swap the root to the end and sift down the reduced heap, producing sorted order in O(n log n) with O(1) space.",
    analogy:
      "Repeatedly take the tallest person out of the group and place them at the back of the line.",
    explanation: [
      "Heap sort is in-place and O(n log n) worst case, but it is not stable and has poor cache locality compared with quick sort.",
      "It is useful when memory is tight and worst-case guarantees matter, such as in embedded or real-time systems.",
    ],
    example: ex(
      "Max heap sort",
      `function heapSort(values) {
  const a = [...values];

  function siftDown(i, size) {
    while (true) {
      const left = i * 2 + 1;
      const right = left + 1;
      let largest = i;

      if (left < size && a[left] > a[largest]) largest = left;
      if (right < size && a[right] > a[largest]) largest = right;
      if (largest === i) break;

      [a[i], a[largest]] = [a[largest], a[i]];
      i = largest;
    }
  }

  for (let i = (a.length >> 1) - 1; i >= 0; i--) siftDown(i, a.length);
  for (let end = a.length - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    siftDown(0, end);
  }
  return a;
}

heapSort([5, 1, 9, 3, 7]); // [1, 3, 5, 7, 9]`,
      "O(n log n) time, O(1) extra space"
    ),
    scenarios: [
      sc(
        "Embedded systems",
        "Sorting must not allocate.",
        "Heap sort works in place with predictable memory."
      ),
      sc(
        "Worst-case guarantees",
        "Input may be adversarial.",
        "The bound is O(n log n) regardless of input order."
      ),
      sc(
        "Not stability-critical",
        "Equal keys are interchangeable.",
        "Heap sort's instability is acceptable."
      ),
    ],
    keyPoints: [
      "Build max heap, then extract",
      "O(1) extra space",
      "Not stable; weaker locality than quick sort",
    ],
    tip:
      "Compare with quick sort and merge sort on stability, memory and worst case. That is the real interview question.",
  },
  {
    topic: "Kth largest and smallest",
    prompt: "How do you find the kth largest or smallest element efficiently?",
    summary:
      "Keep a heap of size k: a min heap for kth largest, a max heap for kth smallest, giving O(n log k) time and O(k) space.",
    analogy:
      "Keep only the k best contenders on the podium; anyone worse is discarded immediately.",
    explanation: [
      "For kth largest, a min heap of size k keeps the k largest seen; the root is the weakest of them, which is the answer at the end.",
      "Quickselect gives average O(n) but has an O(n²) worst case. Use it when mutating the array is allowed and average speed matters.",
    ],
    example: ex(
      "Min heap of size k",
      `class MinHeap {
  constructor() { this.data = []; }
  push(v) {
    const d = this.data;
    d.push(v);
    let i = d.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (d[p] <= d[i]) break;
      [d[p], d[i]] = [d[i], d[p]];
      i = p;
    }
  }
  pop() {
    const d = this.data;
    const top = d[0];
    const last = d.pop();
    if (!d.length) return top;
    d[0] = last;
    let i = 0;
    while (true) {
      const l = i * 2 + 1, r = l + 1;
      let m = i;
      if (l < d.length && d[l] < d[m]) m = l;
      if (r < d.length && d[r] < d[m]) m = r;
      if (m === i) break;
      [d[i], d[m]] = [d[m], d[i]];
      i = m;
    }
    return top;
  }
}

function kthLargest(values, k) {
  const heap = new MinHeap();
  for (const v of values) {
    heap.push(v);
    if (heap.data.length > k) heap.pop();
  }
  return heap.data[0];
}`,
      "O(n log k) time and O(k) space"
    ),
    scenarios: [
      sc(
        "Leaderboards",
        "Show the 10th highest score.",
        "A size-k heap avoids sorting all scores."
      ),
      sc(
        "Streaming",
        "Values arrive continuously.",
        "The heap retains only the current top k."
      ),
      sc(
        "Memory limits",
        "The dataset does not fit in memory.",
        "O(k) space works for huge streams."
      ),
    ],
    keyPoints: [
      "Min heap for kth largest, max heap for kth smallest",
      "Keep exactly k elements",
      "Quickselect is average O(n)",
    ],
    tip:
      "Explain why the heap is inverted. Confusing which root you need is the usual mistake.",
  },
  {
    topic: "Top K frequent elements",
    prompt: "How do you return the k most frequent elements?",
    summary:
      "Count frequencies, then use a heap of size k or bucket sort by frequency; the bucket version is O(n).",
    analogy:
      "Tally votes, then keep only the k candidates with the most votes.",
    explanation: [
      "A heap gives O(n log k) and streams well. Bucket sort by count gives O(n) because frequencies are bounded by n.",
      "Always count first; comparing raw values is meaningless for frequency ranking.",
    ],
    example: ex(
      "Bucket sort by frequency",
      `function topKFrequent(values, k) {
  const counts = new Map();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);

  const buckets = Array.from({ length: values.length + 1 }, () => []);
  for (const [value, count] of counts) buckets[count].push(value);

  const out = [];
  for (let count = buckets.length - 1; count >= 0 && out.length < k; count--) {
    for (const value of buckets[count]) {
      out.push(value);
      if (out.length === k) break;
    }
  }
  return out;
}

topKFrequent(["a","b","a","c","b","a"], 2); // ["a","b"]`,
      "O(n) time with O(n) buckets"
    ),
    scenarios: [
      sc(
        "Trending searches",
        "Show the top k queries.",
        "Bucket sort handles large n without sorting distinct keys."
      ),
      sc(
        "Log analysis",
        "Find the noisiest error codes.",
        "Counting then bucketing is linear."
      ),
      sc(
        "Streaming with bounded memory",
        "Use a heap when the distribution is unknown.",
        "A heap keeps only k candidates."
      ),
    ],
    keyPoints: [
      "Count first, then rank",
      "Heap O(n log k); buckets O(n)",
      "Bucket index is the frequency",
    ],
    tip:
      "Offer both approaches. Showing the linear bucket variant is the differentiator.",
  },
  {
    topic: "Merge K sorted lists",
    prompt: "How do you merge k sorted lists efficiently?",
    summary:
      "Keep the current head of each list in a min heap; repeatedly extract the smallest and push its successor, giving O(n log k).",
    analogy:
      "K queues at a counter: always serve the front person with the smallest ticket, then let the next person in that queue step up.",
    explanation: [
      "A heap of size k compares only the current heads, not all n elements. Each element is pushed and popped once.",
      "Merging pairwise in a tournament is also O(n log k) and can be simpler when lists are arrays.",
    ],
    example: ex(
      "Heap of list heads",
      `function mergeKLists(lists) {
  const heap = [];   // entries: { value, listIndex, node }

  const push = (entry) => {
    heap.push(entry);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].value <= heap[i].value) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };

  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (true) {
        const l = i * 2 + 1, r = l + 1;
        let m = i;
        if (l < heap.length && heap[l].value < heap[m].value) m = l;
        if (r < heap.length && heap[r].value < heap[m].value) m = r;
        if (m === i) break;
        [heap[i], heap[m]] = [heap[m], heap[i]];
        i = m;
      }
    }
    return top;
  };

  for (let i = 0; i < lists.length; i++) {
    if (lists[i]) push({ value: lists[i].value, node: lists[i] });
  }

  const dummy = { next: null };
  let tail = dummy;

  while (heap.length) {
    const { node } = pop();
    tail.next = node;
    tail = node;
    if (node.next) push({ value: node.next.value, node: node.next });
  }
  return dummy.next;
}`,
      "O(n log k) time and O(k) space"
    ),
    scenarios: [
      sc(
        "Log aggregation",
        "Merge k sorted log files.",
        "A heap compares only the heads."
      ),
      sc(
        "Distributed search",
        "Merge ranked results from shards.",
        "Top-k merge stops early once k results exist."
      ),
      sc(
        "External sort",
        "Combine sorted runs from disk.",
        "The heap is the merge step of external sorting."
      ),
    ],
    keyPoints: [
      "Heap size is k, not n",
      "Push the successor after each pop",
      "Pairwise merging is an alternative",
    ],
    tip:
      "State the complexity in terms of total elements n and lists k. That distinction shows you know why a heap helps.",
  },
  {
    topic: "Median from data stream",
    prompt: "How do you maintain the median of a stream in O(log n) per insertion?",
    summary:
      "Keep a max heap for the lower half and a min heap for the upper half, balancing sizes so the median is at a root.",
    analogy:
      "Split a crowd into two equal halves; the median stands at the boundary between them.",
    explanation: [
      "Every value goes to one heap, then rebalancing moves the top if sizes differ by more than one. Both heaps are size ≤ n/2 + 1.",
      "For an odd count the median is the larger heap's root; for an even count it is the average of both roots.",
    ],
    example: ex(
      "Two balanced heaps",
      `class MedianFinder {
  constructor() {
    this.lower = [];   // max heap (store negatives)
    this.upper = [];   // min heap
  }

  add(value) {
    this.lower.push(-value);
    this.lower.sort((a, b) => a - b);        // placeholder for a real heap
    this.upper.push(-this.lower.pop());
    this.upper.sort((a, b) => a - b);

    if (this.upper.length > this.lower.length) {
      this.lower.push(-this.upper.shift());
    }
  }

  median() {
    if (this.lower.length > this.upper.length) return -this.lower[0];
    return (-this.lower[0] + this.upper[0]) / 2;
  }
}`,
      "Real implementations use heap operations, not sort"
    ),
    scenarios: [
      sc(
        "Latency dashboards",
        "Continuously report p50 latency.",
        "Two heaps avoid re-sorting on every sample."
      ),
      sc(
        "Trading",
        "Track the median price in real time.",
        "Insertion is logarithmic and the median is O(1)."
      ),
      sc(
        "Monitoring",
        "Detect distribution shifts.",
        "The running median is robust to outliers."
      ),
    ],
    keyPoints: [
      "Max heap for the lower half, min heap for the upper",
      "Keep sizes balanced within one",
      "Median reads only the roots",
    ],
    tip:
      "Explain the size invariant. Most bugs come from allowing one heap to drift more than one element.",
    diagram: flow("Two-heap median", [
      ["Insert", "Add to the lower max heap."],
      ["Move top", "Move its maximum to the upper min heap."],
      ["Rebalance", "If upper is larger, move its minimum back."],
      ["Read median", "Larger root for odd, average of roots for even."],
    ]),
  },
];

export default lessons;
