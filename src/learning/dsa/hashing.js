import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Hash functions",
    prompt: "What makes a good hash function, and why does distribution matter?",
    summary:
      "A hash function maps a key to a bucket index; it should be deterministic, uniform and fast.",
    analogy:
      "A hash function is a filing clerk who assigns each document a drawer. A good clerk spreads documents evenly.",
    explanation: [
      "Uniform distribution keeps buckets short, which keeps lookup O(1) on average. A poor hash sends many keys to one bucket, degrading to a linear scan.",
      "Security matters too: predictable hashing lets an attacker force collisions. Randomised seeds and keyed hashes defend public services.",
    ],
    example: ex(
      "A simple string hash and why modulo matters",
      `function hashString(text, buckets) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % buckets;
}

hashString("ada", 8);
hashString("grace", 8);
hashString("alan", 8);`,
      "Different keys should land in different buckets on average"
    ),
    scenarios: [
      sc(
        "Session stores",
        "Tokens are looked up on every request.",
        "A uniform hash keeps lookups O(1) and avoids hot buckets."
      ),
      sc(
        "Sharding",
        "Users are distributed across databases.",
        "Hash the user id with a fixed function so the same user maps to the same shard."
      ),
      sc(
        "Adversarial input",
        "A public endpoint accepts arbitrary keys.",
        "Use a keyed or randomised hash to prevent collision attacks."
      ),
    ],
    keyPoints: [
      "Deterministic, uniform and fast",
      "Modulo maps the hash to a bucket",
      "Predictable hashes are a denial-of-service risk",
    ],
    tip:
      "Mention collision attacks. It shows the topic is about reliability and security, not just a formula.",
  },
  {
    topic: "Hash tables",
    prompt: "How does a hash table achieve average O(1) lookup, and what affects its performance?",
    summary:
      "A hash table stores key-value pairs in buckets chosen by hash, resizing to keep the load factor low.",
    analogy:
      "A hash table is a wall of labelled drawers. The label is computed from the key, so you go straight to the drawer.",
    explanation: [
      "Lookup hashes the key, finds the bucket, then compares keys within it. The average cost is O(1 + load factor); resizing keeps the load factor bounded.",
      "Worst case is O(n) when all keys collide. Iteration order is implementation-defined, so never rely on it for business logic.",
    ],
    example: ex(
      "Map operations and load factor",
      `const sessions = new Map();

sessions.set("token-1", { userId: 42 });   // O(1) average
sessions.get("token-1");                   // O(1) average
sessions.has("token-2");                   // O(1) average
sessions.delete("token-1");                // O(1) average

// load factor = entries / buckets
// JS engines resize automatically, keeping average cost low
`,
      "Average O(1); worst case O(n) under heavy collisions"
    ),
    scenarios: [
      sc(
        "Caching",
        "Memoised results are keyed by arguments.",
        "A hash map turns repeated computation into a lookup."
      ),
      sc(
        "Deduplication",
        "Import must skip rows already seen.",
        "Track keys in a Set or Map while streaming."
      ),
      sc(
        "Session lookup",
        "Every request needs its user from a token.",
        "Hash maps keep the hot path O(1) without scanning."
      ),
    ],
    keyPoints: [
      "Average O(1), worst O(n)",
      "Load factor drives resizing",
      "Iteration order is not guaranteed",
    ],
    tip:
      "Give both average and worst case. Quoting only O(1) is technically incomplete and invites a follow-up.",
    diagram: flow("Hash table lookup", [
      ["Hash the key", "Compute an integer from the key."],
      ["Map to a bucket", "Use modulo or a mask."],
      ["Compare keys", "Search within the bucket for an exact match."],
      ["Resize when full", "Rehash to keep the load factor low."],
    ]),
  },
  {
    topic: "Collision handling",
    prompt: "What is a hash collision, and how do the main strategies differ?",
    summary:
      "A collision is two keys mapping to the same bucket; separate chaining stores a list per bucket, open addressing probes for another slot.",
    analogy:
      "When two guests get the same room number, chaining gives one a bed in the same room; open addressing walks them to the next free room.",
    explanation: [
      "Chaining tolerates high load factors but needs extra objects and hurts cache locality. Open addressing keeps everything in one array but degrades sharply near full capacity.",
      "Both must verify the full key, not just the hash. Deletion is easy in chaining and needs tombstones in open addressing.",
    ],
    example: ex(
      "Bucket layout differs, lookup does not",
      `// Chaining (conceptual)
buckets[index] = [
  ["ada", 1],
  ["grace", 2],   // same bucket, different keys
];

// Open addressing (conceptual)
slots[index] = ["ada", 1];
// occupied -> probe index+1, index+2, ... until empty

// Both still compare the key:
function get(bucket, key) {
  for (const [k, v] of bucket) if (k === key) return v;
  return undefined;
}`,
      "A matching hash is not a matching key"
    ),
    scenarios: [
      sc(
        "In-memory caches",
        "Many short-lived entries with predictable keys.",
        "Open addressing has better locality; chaining tolerates growth better."
      ),
      sc(
        "Untrusted keys",
        "Attackers can force collisions.",
        "Chaining with a per-bucket limit and randomised hashing bounds the damage."
      ),
      sc(
        "Deletion-heavy maps",
        "Entries are removed frequently.",
        "Chaining avoids tombstone buildup; open addressing needs careful tombstones."
      ),
    ],
    keyPoints: [
      "Always compare the full key",
      "Chaining uses extra nodes; open addressing uses one array",
      "Open addressing degrades near full capacity",
    ],
    tip:
      "Say how deletion works in each strategy. It is the detail that separates textbook knowledge from implementation experience.",
  },
  {
    topic: "Separate chaining",
    prompt: "How does separate chaining work, and what are its trade-offs?",
    summary:
      "Each bucket holds a list (or tree) of entries; collisions append to the bucket and lookup scans it.",
    analogy:
      "Each drawer holds a folder with several documents instead of one.",
    explanation: [
      "Lookup hashes to a bucket then scans it, so cost is O(1 + α) where α is the load factor. Java's HashMap converts long chains to trees to bound the worst case.",
      "Chaining survives load factors above 1 without catastrophic failure, but each entry needs a node pointer, which costs memory and cache locality.",
    ],
    example: ex(
      "A minimal chained map",
      `class ChainedMap {
  constructor(buckets = 8) {
    this.buckets = Array.from({ length: buckets }, () => []);
  }

  #index(key) {
    let h = 0;
    for (const c of String(key)) h = (h * 31 + c.codePointAt(0)) | 0;
    return Math.abs(h) % this.buckets.length;
  }

  set(key, value) {
    const bucket = this.buckets[this.#index(key)];
    const entry = bucket.find(([k]) => k === key);
    if (entry) entry[1] = value;
    else bucket.push([key, value]);
  }

  get(key) {
    const entry = this.buckets[this.#index(key)].find(([k]) => k === key);
    return entry ? entry[1] : undefined;
  }
}`,
      "Average O(1 + load factor); worst O(n)"
    ),
    scenarios: [
      sc(
        "Language runtimes",
        "A general-purpose map must tolerate growth.",
        "Chaining with periodic resizing keeps average cost low."
      ),
      sc(
        "Object metadata",
        "Keys are objects that cannot be hashed stably.",
        "A side table keyed by identity works; libraries may use chaining internally."
      ),
      sc(
        "High-load use",
        "Memory is tight and the load factor is capped low.",
        "Chaining wastes pointer space; open addressing may fit better."
      ),
    ],
    keyPoints: [
      "Bucket holds multiple entries",
      "Cost grows with bucket length",
      "Resizing keeps the load factor bounded",
    ],
    tip:
      "Mention treeifying long chains. It explains how libraries protect worst-case latency.",
  },
  {
    topic: "Open addressing",
    prompt: "How does open addressing resolve collisions, and what probing strategies exist?",
    summary:
      "Open addressing stores entries directly in the table and probes for the next free slot using linear, quadratic or double hashing.",
    analogy:
      "A car park with no reserved spaces: if your spot is taken, check the next one until you find a gap.",
    explanation: [
      "Linear probing is cache-friendly but causes clustering; quadratic probing spreads but may not find a free slot; double hashing uses a second hash for the step size.",
      "Deletion requires tombstones so probe chains remain searchable. Rehashing also clears tombstones.",
    ],
    example: ex(
      "Linear probing with tombstones",
      `class OpenMap {
  constructor(size = 8) {
    this.slots = new Array(size).fill(null);
  }

  #hash(key) {
    let h = 0;
    for (const c of String(key)) h = (h * 31 + c.codePointAt(0)) | 0;
    return Math.abs(h);
  }

  set(key, value) {
    let i = this.#hash(key) % this.slots.length;
    while (this.slots[i] && this.slots[i].key !== key) {
      i = (i + 1) % this.slots.length;   // linear probe
    }
    this.slots[i] = { key, value };
  }

  get(key) {
    let i = this.#hash(key) % this.slots.length;
    while (this.slots[i]) {
      if (this.slots[i].key === key) return this.slots[i].value;
      i = (i + 1) % this.slots.length;
    }
    return undefined;
  }
}`,
      "Keep the load factor below ~0.7 or probe lengths explode"
    ),
    scenarios: [
      sc(
        "High-performance maps",
        "Lookups must be cache-friendly.",
        "Open addressing stores entries contiguously, reducing pointer chasing."
      ),
      sc(
        "Embedded systems",
        "Memory is constrained.",
        "No per-entry nodes, but the table must stay sparse."
      ),
      sc(
        "Deletion-heavy workloads",
        "Entries expire constantly.",
        "Tombstones accumulate; rehash periodically to reclaim them."
      ),
    ],
    keyPoints: [
      "Probe sequences: linear, quadratic, double hashing",
      "Tombstones are required for deletion",
      "Load factor must stay below the design limit",
    ],
    tip:
      "Explain clustering in linear probing. It is the reason alternatives exist, and interviewers often ask for it.",
  },
  {
    topic: "Frequency maps",
    prompt: "How do frequency maps simplify counting problems?",
    summary:
      "A frequency map counts occurrences in one pass, then answers top-k, majority or duplicate questions from counts.",
    analogy:
      "A frequency map is a tally sheet you can query later instead of recounting the room.",
    explanation: [
      "Build the map in O(n), then either scan it for the answer or combine it with a heap for top-k. The map costs O(k) space for k distinct keys.",
      "For small bounded alphabets, an array beats a map. For streaming constraints, a map is usually unavoidable.",
    ],
    example: ex(
      "Top-k frequent elements",
      `function topK(values, k) {
  const counts = new Map();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([value]) => value);
}

topK(["a", "b", "a", "c", "b", "a"], 2); // ["a", "b"]`,
      "Counting is O(n); sorting distinct keys adds O(d log d)"
    ),
    scenarios: [
      sc(
        "Trending topics",
        "Show the most frequent search terms.",
        "Count once, then use a heap or bucket sort for top-k."
      ),
      sc(
        "Log triage",
        "Find the noisiest error codes.",
        "Frequency maps surface the dominant failure quickly."
      ),
      sc(
        "Inventory",
        "Aggregate SKU quantities across orders.",
        "One pass builds the map; downstream logic reads counts."
      ),
    ],
    keyPoints: [
      "One pass to count, then query",
      "Heap or bucket sort for top-k",
      "Array for bounded keys, Map otherwise",
    ],
    tip:
      "Mention the bucket-sort variant for top-k in O(n). It is the optimisation that beats sorting every distinct key.",
  },
  {
    topic: "Hash sets",
    prompt: "What is a hash set, and when is it better than a frequency map?",
    summary:
      "A hash set stores unique keys and answers membership in O(1) average with less memory than a map of counts.",
    analogy:
      "A hash set is a guest list: it only records whether someone is on it, not how many times they came.",
    explanation: [
      "Use a Set for presence, deduplication and visited tracking. Use a Map when counts or associated values matter.",
      "Sets preserve insertion order in JavaScript and iterate in O(n). They are the default for cycle detection and seen-before checks.",
    ],
    example: ex(
      "Deduplicate and detect repeats",
      `function unique(values) {
  return [...new Set(values)];
}

function firstDuplicate(values) {
  const seen = new Set();
  for (const value of values) {
    if (seen.has(value)) return value;
    seen.add(value);
  }
  return null;
}

unique([1, 2, 2, 3, 1]);      // [1, 2, 3]
firstDuplicate([4, 5, 4, 6]); // 4`,
      "Membership is O(1) average; iteration is O(n)"
    ),
    scenarios: [
      sc(
        "Permissions",
        "Check whether a role grants an action.",
        "A Set turns a list membership scan into O(1)."
      ),
      sc(
        "Graph traversal",
        "Track visited nodes during BFS.",
        "A Set avoids revisiting and prevents cycles."
      ),
      sc(
        "Union of lists",
        "Combine two id lists without duplicates.",
        "Set union is concise and close to O(n + m)."
      ),
    ],
    keyPoints: [
      "Membership in O(1) average",
      "No counts or values",
      "Insertion order is preserved in JS",
    ],
    tip:
      "Use the word 'presence'. Sets answer relevance, maps answer quantity.",
  },
  {
    topic: "Two Sum",
    prompt: "How do you solve Two Sum in one pass, and what does it assume?",
    summary:
      "Store each value's complement target while scanning; if a value is already in the map, its complement appeared earlier.",
    analogy:
      "Keep a coat check of numbers you have seen. For each new number, ask whether its partner is already checked in.",
    explanation: [
      "The one-pass map gives O(n) time and O(n) space. The sorted two-pointer version is O(n log n) time and O(1) space, and it changes index tracking.",
      "Decide what to return: indices or values, first pair or all pairs. Duplicates are handled naturally by checking before inserting.",
    ],
    example: ex(
      "One-pass index lookup",
      `function twoSum(values, target) {
  const seen = new Map();   // value -> index

  for (let i = 0; i < values.length; i++) {
    const need = target - values[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(values[i], i);
  }
  return null;
}

twoSum([2, 7, 11, 15], 9); // [0, 1]`,
      "O(n) time, O(n) space"
    ),
    scenarios: [
      sc(
        "Expense matching",
        "Find two transactions that sum to a known amount.",
        "A map finds the pair in one pass."
      ),
      sc(
        "Inventory pairing",
        "Match products that fill a shipment exactly.",
        "Handle duplicates by storing counts if multiple pairs matter."
      ),
      sc(
        "Memory-constrained search",
        "Sorting is acceptable and extra memory is not.",
        "Sort, then use opposite-direction pointers."
      ),
    ],
    keyPoints: [
      "Store complement or value in a map",
      "Check before inserting to avoid self-pairing",
      "Sorted variant trades time for space",
    ],
    tip:
      "Clarify whether the array is sorted. The expected solution changes completely, and interviewers often omit that detail.",
  },
  {
    topic: "Group anagrams",
    prompt: "How do you group anagrams efficiently, and what key should you use?",
    summary:
      "Group words by a canonical key — sorted letters or a character-count signature — using a map from key to list.",
    analogy:
      "Every anagram is the same set of tiles. Sort the tiles and identical sets share a label.",
    explanation: [
      "Sorting each word costs O(k log k) per word; counting characters costs O(k) but needs a fixed alphabet or a tuple key.",
      "The key must be canonical: equal for every anagram and different for non-anagrams. Watch separators when building a string key.",
    ],
    example: ex(
      "Count signature as the key",
      `function groupAnagrams(words) {
  const groups = new Map();

  for (const word of words) {
    const counts = new Array(26).fill(0);
    for (const char of word) counts[char.charCodeAt(0) - 97]++;

    const key = counts.join("#");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}

groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"]);
// [["eat","tea","ate"], ["tan","nat"], ["bat"]]`,
      "O(total characters) with fixed-alphabet counting"
    ),
    scenarios: [
      sc(
        "Search normalisation",
        "Treat spelling variations as the same query.",
        "Canonical keys group equivalent terms without pairwise comparison."
      ),
      sc(
        "Log clustering",
        "Group messages that differ only by token order.",
        "Sort tokens per message and key the group."
      ),
      sc(
        "Vocabulary tools",
        "Find all anagram families in a dictionary.",
        "One pass with count keys is linear in total input."
      ),
    ],
    keyPoints: [
      "Canonical key defines the group",
      "Sorted key is simple; count key is faster",
      "Separators prevent key collisions",
    ],
    tip:
      "Explain why the key is canonical. That reasoning transfers to every grouping problem.",
  },
  {
    topic: "Longest consecutive sequence",
    prompt: "How do you find the longest run of consecutive integers in O(n)?",
    summary:
      "Put values in a set, then start counting only at sequence starts (no n-1 in the set), giving O(n) total.",
    analogy:
      "Only join a queue at its front. If someone is already ahead of you, you are in the middle and should not recount.",
    explanation: [
      "A naive sort is O(n log n). The set approach checks each possible start once; each value is extended at most once, so the total is O(n).",
      "Duplicates collapse naturally in the set. The key guard is `!set.has(value - 1)`.",
    ],
    example: ex(
      "Counting from sequence starts only",
      `function longestConsecutive(values) {
  const set = new Set(values);
  let best = 0;

  for (const value of set) {
    if (set.has(value - 1)) continue;   // not a start

    let length = 1;
    while (set.has(value + length)) length++;
    best = Math.max(best, length);
  }
  return best;
}

longestConsecutive([100, 4, 200, 1, 3, 2]); // 4 ([1,2,3,4])`,
      "Each value is visited a constant number of times"
    ),
    scenarios: [
      sc(
        "Session streaks",
        "Find the longest run of consecutive active days.",
        "A set avoids sorting and handles duplicates."
      ),
      sc(
        "Id gaps",
        "Detect the largest contiguous block of ids.",
        "Start-only counting keeps it linear."
      ),
      sc(
        "Game levels",
        "Check the longest unlocked sequence.",
        "Set membership answers adjacency in O(1)."
      ),
    ],
    keyPoints: [
      "Only count from starts",
      "Set gives O(1) adjacency checks",
      "Total O(n), not O(n²)",
    ],
    tip:
      "The guard is the algorithm. Without `value - 1` absent, the loop becomes quadratic.",
  },
  {
    topic: "Subarray sum equals K",
    prompt: "How do you count subarrays whose sum equals K in one pass?",
    summary:
      "Track prefix sums and their frequencies; a subarray ending at i sums to K when an earlier prefix equals current - K.",
    analogy:
      "If your odometer now reads 100 and you want a 30 km trip, look for an earlier reading of 70.",
    explanation: [
      "Maintain running sum and a map from prefix sum to count, initialised with {0: 1} to allow subarrays starting at index 0.",
      "This handles negative numbers, where a sliding window fails. The same pattern solves count of subarrays with a given XOR or remainder.",
    ],
    example: ex(
      "Prefix sums with frequencies",
      `function subarraySum(values, target) {
  const counts = new Map([[0, 1]]);
  let sum = 0;
  let total = 0;

  for (const value of values) {
    sum += value;
    total += counts.get(sum - target) ?? 0;
    counts.set(sum, (counts.get(sum) ?? 0) + 1);
  }
  return total;
}

subarraySum([1, 2, 3], 3);       // 2: [3], [1,2]
subarraySum([1, -1, 0], 0);      // 3: [1,-1], [0], [1,-1,0]`,
      "O(n) time and O(n) space; negatives are fine"
    ),
    scenarios: [
      sc(
        "Financial ledgers",
        "Count periods with a zero net balance.",
        "Prefix sums handle negative adjustments where a window cannot."
      ),
      sc(
        "Event streams",
        "Find windows summing to a quota.",
        "Frequency of prefix sums counts all such windows at once."
      ),
      sc(
        "Binary subarrays",
        "Count subarrays with a target XOR.",
        "Replace sum with XOR and the same prefix-frequency pattern works."
      ),
    ],
    keyPoints: [
      "Map prefix sum to frequency",
      "Seed {0: 1} for prefix-from-start",
      "Works with negatives; sliding window does not",
    ],
    tip:
      "Mention the seeded zero. Forgetting it drops every subarray that starts at index 0.",
    diagram: flow("Prefix frequency", [
      ["Running sum", "Add the current value to prefix."],
      ["Look up prefix - K", "Each earlier match ends a valid subarray."],
      ["Add to answer", "Use the stored frequency, not just presence."],
      ["Record prefix", "Increment the count for the new prefix."],
    ]),
  },
];

export default lessons;
