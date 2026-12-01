import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Trie",
    prompt: "What is a trie, and when is it better than a hash set?",
    summary:
      "A trie stores strings character by character in a tree, enabling prefix queries, ordered traversal and autocomplete in O(length).",
    analogy:
      "A library organised by the first letter, then the second, then the third — all words sharing a prefix travel together.",
    explanation: [
      "Each node is a map from character to child plus an isWord flag. Insert and lookup cost O(L) for a word of length L, independent of how many words are stored.",
      "Tries beat hash sets when you need prefix search, lexicographic order or to share storage across common prefixes. Hash sets cannot answer 'all words starting with pre-' cheaply.",
    ],
    example: ex(
      "Insert, search and prefix",
      `class TrieNode {
  constructor() {
    this.children = new Map();
    this.isWord = false;
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(word) {
    let node = this.root;
    for (const char of word) {
      if (!node.children.has(char)) {
        node.children.set(char, new TrieNode());
      }
      node = node.children.get(char);
    }
    node.isWord = true;
  }

  search(word) {
    let node = this.root;
    for (const char of word) {
      if (!node.children.has(char)) return false;
      node = node.children.get(char);
    }
    return node.isWord;
  }

  startsWith(prefix) {
    let node = this.root;
    for (const char of prefix) {
      if (!node.children.has(char)) return false;
      node = node.children.get(char);
    }
    return true;
  }
}

const trie = new Trie();
trie.insert("apple");
trie.search("apple");      // true
trie.startsWith("app");    // true`,
      "O(L) per operation, regardless of dictionary size"
    ),
    scenarios: [
      sc(
        "Autocomplete",
        "Suggest words as the user types.",
        "Walk the prefix once, then collect completions below that node."
      ),
      sc(
        "Spell checking",
        "Check whether a prefix is valid.",
        "startsWith is O(prefix length), not a full scan."
      ),
      sc(
        "Routing tables",
        "Match the longest prefix of an address.",
        "Tries are the classic longest-prefix-match structure."
      ),
    ],
    keyPoints: [
      "Character-level tree with isWord flags",
      "O(L) insert and lookup",
      "Best for prefix and ordered queries",
    ],
    tip:
      "Use a Map of children in JavaScript, not a 26-slot array, unless the alphabet is guaranteed lowercase.",
    diagram: flow("Trie lookup", [
      ["Start at root", "One node per character depth."],
      ["Follow the char", "Missing child means no match."],
      ["Consume the word", "Walk one edge per character."],
      ["Check isWord", "A path can exist without being a word."],
      ["Prefix query", "Return the subtree under the prefix node."],
    ]),
  },
  {
    topic: "Segment tree",
    prompt: "What is a segment tree, and what operations does it support?",
    summary:
      "A segment tree stores aggregates over ranges in a binary tree, giving O(log n) range queries and point updates.",
    analogy:
      "A tournament bracket: each match stores the result of a group, so a query combines a few bracket nodes instead of every player.",
    explanation: [
      "Each node covers an interval; leaves are single elements, and parents combine their children's aggregates. Build is O(n).",
      "Range query decomposes into O(log n) nodes. Point update walks one root-to-leaf path. Lazy propagation extends it to range updates.",
    ],
    example: ex(
      "Range sum with point updates",
      `class SegmentTree {
  constructor(values) {
    this.n = values.length;
    this.tree = new Array(4 * this.n).fill(0);
    this.build(values, 1, 0, this.n - 1);
  }

  build(values, node, lo, hi) {
    if (lo === hi) { this.tree[node] = values[lo]; return; }
    const mid = (lo + hi) >> 1;
    this.build(values, node * 2, lo, mid);
    this.build(values, node * 2 + 1, mid + 1, hi);
    this.tree[node] = this.tree[node * 2] + this.tree[node * 2 + 1];
  }

  update(index, value, node = 1, lo = 0, hi = this.n - 1) {
    if (lo === hi) { this.tree[node] = value; return; }
    const mid = (lo + hi) >> 1;
    if (index <= mid) this.update(index, value, node * 2, lo, mid);
    else this.update(index, value, node * 2 + 1, mid + 1, hi);
    this.tree[node] = this.tree[node * 2] + this.tree[node * 2 + 1];
  }

  query(left, right, node = 1, lo = 0, hi = this.n - 1) {
    if (right < lo || hi < left) return 0;
    if (left <= lo && hi <= right) return this.tree[node];
    const mid = (lo + hi) >> 1;
    return this.query(left, right, node * 2, lo, mid) +
           this.query(left, right, node * 2 + 1, mid + 1, hi);
  }
}`,
      "Build O(n), query and update O(log n)"
    ),
    scenarios: [
      sc(
        "Dashboards",
        "Repeated range totals with live updates.",
        "Segment trees beat re-summing the range each time."
      ),
      sc(
        "Range minimum queries",
        "Find the minimum in any subarray.",
        "Replace sum with min in the combine step."
      ),
      sc(
        "Range updates",
        "Add a value to every element in a range.",
        "Lazy propagation applies the change to whole nodes."
      ),
    ],
    keyPoints: [
      "Tree over intervals",
      "Query O(log n), update O(log n)",
      "Lazy propagation for range updates",
    ],
    tip:
      "Mention lazy propagation when the update is a range. Without it, range updates degrade to O(n).",
    diagram: flow("Segment tree query", [
      ["Root covers [0, n)", "Start at the whole range."],
      ["Fully inside?", "Return the stored aggregate."],
      ["Disjoint?", "Return the identity value."],
      ["Partial overlap", "Split and combine both children."],
      ["Result", "At most O(log n) nodes touched."],
    ]),
  },
  {
    topic: "Fenwick tree",
    prompt: "What is a Fenwick tree, and when is it preferable to a segment tree?",
    summary:
      "A Fenwick (binary indexed) tree supports prefix-sum queries and point updates in O(log n) with far less code and memory than a segment tree.",
    analogy:
      "A nested set of running totals where each index is responsible for a block whose size is its lowest set bit.",
    explanation: [
      "The tree array stores partial sums; updating index i adds to i, i + lowbit(i), and so on. Prefix query subtracts lowbit steps from i.",
      "It only handles invertible aggregates such as sum and XOR. Range minimum needs a segment tree or sparse table.",
    ],
    example: ex(
      "Prefix sums with lowbit",
      `class Fenwick {
  constructor(n) {
    this.n = n;
    this.tree = new Array(n + 1).fill(0);
  }

  add(index, delta) {
    for (let i = index + 1; i <= this.n; i += i & -i) {
      this.tree[i] += delta;
    }
  }

  prefixSum(index) {
    let total = 0;
    for (let i = index + 1; i > 0; i -= i & -i) {
      total += this.tree[i];
    }
    return total;
  }

  rangeSum(left, right) {
    return this.prefixSum(right) - (left > 0 ? this.prefixSum(left - 1) : 0);
  }
}

const fenwick = new Fenwick(5);
[1, 2, 3, 4, 5].forEach((v, i) => fenwick.add(i, v));
fenwick.rangeSum(1, 3); // 9`,
      "O(log n) update and prefix query, O(n) memory"
    ),
    scenarios: [
      sc(
        "Counters",
        "Running totals that update frequently.",
        "Fenwick is compact and cache-friendly."
      ),
      sc(
        "Inversion counting",
        "Count how many earlier values exceed the current one.",
        "A Fenwick over compressed ranks counts in O(n log n)."
      ),
      sc(
        "Frequency queries",
        "How many events happened up to time t?",
        "The prefix query answers it directly."
      ),
    ],
    keyPoints: [
      "Uses the lowest set bit",
      "Only invertible aggregates",
      "Much smaller than a segment tree",
    ],
    tip:
      "Say what Fenwick cannot do: range minimum. That boundary explains when to reach for a segment tree instead.",
  },
  {
    topic: "Sparse table",
    prompt: "What is a sparse table, and what makes it ideal for static range queries?",
    summary:
      "A sparse table precomputes answers for power-of-two ranges, answering static range minimum queries in O(1) after O(n log n) preprocessing.",
    analogy:
      "A precomputed cheat sheet of block sizes 1, 2, 4, 8 — any range is covered by two overlapping blocks.",
    explanation: [
      "st[k][i] stores the aggregate over [i, i + 2^k). A query [l, r] uses k = floor(log2(r - l + 1)) and combines two overlapping blocks of size 2^k.",
      "The overlap trick works for idempotent operations such as min, max and gcd, but not for sum. The table is static; updates require rebuilding.",
    ],
    example: ex(
      "Range minimum in O(1)",
      `function buildSparse(values) {
  const n = values.length;
  const log = new Array(n + 1).fill(0);
  for (let i = 2; i <= n; i++) log[i] = log[i >> 1] + 1;

  const levels = log[n] + 1;
  const st = Array.from({ length: levels }, () => new Array(n).fill(0));
  st[0] = [...values];

  for (let k = 1; k < levels; k++) {
    for (let i = 0; i + (1 << k) <= n; i++) {
      st[k][i] = Math.min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);
    }
  }
  return { st, log };
}

function rangeMin({ st, log }, l, r) {
  const k = log[r - l + 1];
  return Math.min(st[k][l], st[k][r - (1 << k) + 1]);
}

const table = buildSparse([4, 2, 9, 1, 7, 3]);
rangeMin(table, 1, 4); // 1`,
      "Build O(n log n); query O(1); no updates"
    ),
    scenarios: [
      sc(
        "Static data",
        "Read-only arrays with many range queries.",
        "Sparse tables answer each query in constant time."
      ),
      sc(
        "Log analysis",
        "Minimum or maximum over time windows.",
        "Idempotent aggregates fit the overlapping-block trick."
      ),
      sc(
        "Competitive programming",
        "Many RMQs on a fixed array.",
        "O(1) queries beat a segment tree's O(log n)."
      ),
    ],
    keyPoints: [
      "Power-of-two blocks",
      "Two overlapping blocks answer a query",
      "Only static, idempotent aggregates",
    ],
    tip:
      "State the idempotence requirement. Summing two overlapping blocks would double-count, which is the classic mistake.",
  },
  {
    topic: "Disjoint Set Union",
    prompt: "How does DSU maintain disjoint sets, and what operations does it support?",
    summary:
      "DSU supports find (which set owns an element) and union (merge two sets), with path compression and union by rank giving near-constant amortized time.",
    analogy:
      "Each club has a president; to merge two clubs, one president reports to the other, and members ask their leader who the president is.",
    explanation: [
      "parent[x] points toward the representative. find walks to the root and compresses the path so future queries are faster.",
      "union attaches the shorter tree under the taller one by rank or size. The combined structure answers dynamic connectivity and detects cycles.",
    ],
    example: ex(
      "Find and union",
      `class DSU {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.count = n;
  }

  find(x) {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);   // compress
    }
    return this.parent[x];
  }

  union(a, b) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;

    if (this.rank[ra] < this.rank[rb]) this.parent[ra] = rb;
    else if (this.rank[ra] > this.rank[rb]) this.parent[rb] = ra;
    else { this.parent[rb] = ra; this.rank[ra]++; }

    this.count--;
    return true;
  }

  connected(a, b) {
    return this.find(a) === this.find(b);
  }
}

const dsu = new DSU(5);
dsu.union(0, 1);
dsu.union(1, 2);
dsu.connected(0, 2);   // true`,
      "Near O(1) amortized per operation"
    ),
    scenarios: [
      sc(
        "Dynamic connectivity",
        "Edges arrive over time and components merge.",
        "DSU handles merges online."
      ),
      sc(
        "Cycle detection",
        "An edge inside one component closes a cycle.",
        "union returns false when the endpoints already match."
      ),
      sc(
        "Account deduplication",
        "Records refer to the same person.",
        "Union merges identities; find resolves the canonical id."
      ),
    ],
    keyPoints: [
      "find returns the representative",
      "Path compression flattens the tree",
      "Union by rank keeps it shallow",
    ],
    tip:
      "Mention that DSU cannot split sets. That limitation matters for problems with deletions.",
  },
  {
    topic: "Ordered sets",
    prompt: "What is an ordered set, and how do you implement one in JavaScript?",
    summary:
      "An ordered set keeps unique elements sorted, supporting predecessor, successor and range queries in O(log n) — JavaScript has no built-in one.",
    analogy:
      "A sorted shelf where you can find the nearest smaller and nearest larger item without scanning.",
    explanation: [
      "Balanced BSTs (TreeSet in Java, std::set in C++) provide O(log n) insert, delete, lower_bound and upper_bound. Python uses sortedcontainers.",
      "In JavaScript, a sorted array with binary search gives O(log n) lookup but O(n) insertion, or you implement an order-statistic tree. Choose by workload.",
    ],
    example: ex(
      "Sorted array as an ordered set",
      `function lowerBound(sorted, target) {
  let lo = 0, hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;   // first index with value >= target
}

const set = [1, 3, 5, 7];

function insert(value) {
  const i = lowerBound(set, value);
  if (set[i] !== value) set.splice(i, 0, value);   // O(n) shift
}

insert(4);          // [1, 3, 4, 5, 7]
set[lowerBound(set, 5)]; // 5 (successor)
set[lowerBound(set, 5) - 1]; // 4 (predecessor)`,
      "Lookup O(log n); insertion O(n) without a balanced tree"
    ),
    scenarios: [
      sc(
        "Leaderboards",
        "Find the player just above a score.",
        "lower_bound answers predecessor and successor."
      ),
      sc(
        "Booking systems",
        "Find the next free slot after a time.",
        "Ordered sets support range scans."
      ),
      sc(
        "JavaScript gap",
        "The language lacks TreeSet.",
        "Use a sorted array for reads, or a library for write-heavy use."
      ),
    ],
    keyPoints: [
      "Sorted unique keys",
      "lower_bound / upper_bound are the key operations",
      "JS requires a library or a sorted array",
    ],
    tip:
      "Name lower_bound explicitly. It is the operation that separates an ordered set from a hash set.",
  },
  {
    topic: "Balanced BST concepts",
    prompt: "How do balanced BSTs keep operations O(log n), and what are the main types?",
    summary:
      "Balanced BSTs maintain a height of O(log n) through rotations, so search, insert and delete stay logarithmic even after adversarial input.",
    analogy:
      "A mobile that rebalances itself whenever one side gets too heavy.",
    explanation: [
      "AVL trees keep subtree heights within one, using single and double rotations. Red-black trees allow looser balance but fewer rotations, which suits write-heavy workloads.",
      "Rotations preserve inorder order while changing shape. Both guarantee O(log n) height and ordered traversal.",
    ],
    example: ex(
      "Rotation preserves order",
      `// Right rotation around y:
//        y                x
//       / \\              / \\
//      x   C    -->     A   y
//     / \\                  / \\
//    A   B                B   C
//
// Inorder before:  A x B y C
// Inorder after:   A x B y C   (unchanged)

function rotateRight(y) {
  const x = y.left;
  y.left = x.right;
  x.right = y;
  return x;   // new subtree root
}

function rotateLeft(x) {
  const y = x.right;
  x.right = y.left;
  y.left = x;
  return y;
}`,
      "Rotations restore balance without changing sorted order"
    ),
    scenarios: [
      sc(
        "Ordered indexes",
        "Keys arrive in sorted order, which degenerates a plain BST.",
        "Self-balancing keeps height logarithmic."
      ),
      sc(
        "Language runtimes",
        "Maps and sets need predictable worst-case lookup.",
        "Red-black trees back many standard libraries."
      ),
      sc(
        "Databases",
        "In-memory ordered structures need stable latency.",
        "Balanced trees avoid the sorted-input worst case."
      ),
    ],
    keyPoints: [
      "Height O(log n) is the goal",
      "Rotations preserve inorder order",
      "AVL is stricter; red-black rotates less",
    ],
    tip:
      "Explain one rotation with the inorder sequence unchanged. That single fact makes rotations intuitive.",
  },
  {
    topic: "B-tree and B+ tree fundamentals",
    prompt: "Why do databases use B-trees and B+ trees instead of binary search trees?",
    summary:
      "B-trees are high-fanout balanced trees designed for disk pages, so a lookup touches O(log_B n) nodes and far fewer I/Os than a binary tree.",
    analogy:
      "A book index with few large pages is faster to consult than a deep chain of one-line pages.",
    explanation: [
      "Each node holds many keys and children, sized to one disk page. With fanout B, height is log_B n, which is tiny for millions of rows.",
      "B+ trees store all values in leaves and link leaves for range scans, which is why they back most relational indexes. Internal nodes only route.",
    ],
    example: ex(
      "Fanout changes the height",
      `// Binary tree: height ~ log2(n)
// n = 1,000,000 -> about 20 levels, 20 page reads

// B+ tree with fanout 100:
// height ~ log100(n)
// n = 1,000,000 -> about 3 levels, 3 page reads

// Leaves are linked for range scans:
//   [1,2,3] -> [4,5,6] -> [7,8,9]
// A range query walks leaves sequentially
// instead of revisiting the root each time.`,
      "High fanout reduces I/O; linked leaves accelerate ranges"
    ),
    scenarios: [
      sc(
        "Database indexes",
        "Point lookups and range scans on disk.",
        "B+ trees minimise page reads and link leaves for ranges."
      ),
      sc(
        "File systems",
        "Directory entries stored on block devices.",
        "B-trees match block granularity."
      ),
      sc(
        "Key-value stores",
        "Sorted on-disk storage with range queries.",
        "LSM trees are an alternative for write-heavy workloads."
      ),
    ],
    keyPoints: [
      "High fanout matches disk pages",
      "Height is log_B n, not log2 n",
      "B+ stores values in linked leaves",
    ],
    tip:
      "Answer in terms of I/O, not comparisons. That is the entire reason B-trees exist.",
    diagram: flow("Why B+ trees win on disk", [
      ["Disk page", "The unit of I/O cost."],
      ["Node = one page", "Many keys and children per node."],
      ["High fanout", "Height drops to a few levels."],
      ["Leaves linked", "Range scans read sequentially."],
      ["Result", "Fewer page reads per query."],
    ]),
  },
];

export default lessons;
