import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Activity selection",
    prompt:
      "How do you select the maximum number of non-overlapping activities?",
    summary:
      "Sort activities by finishing time and greedily take each one that starts after the last chosen finish; O(n log n) and optimal.",
    analogy:
      "A single meeting room: always book the meeting that ends earliest so the room is free sooner for the next one.",
    explanation: [
      "Choosing the earliest finish leaves the maximum remaining time. Sorting by start or duration does not have that guarantee.",
      "Keep the last finish time and accept an activity only when its start is at least that value. One pass after sorting.",
    ],
    example: ex(
      "Earliest finish first",
      `function maxActivities(activities) {
  // activities: [start, finish]
  const sorted = [...activities].sort((a, b) => a[1] - b[1]);
  let count = 0;
  let lastFinish = -Infinity;

  for (const [start, finish] of sorted) {
    if (start >= lastFinish) {
      count++;
      lastFinish = finish;
    }
  }
  return count;
}

maxActivities([[1,4],[3,5],[0,6],[5,7],[3,9],[5,9],[6,10],[8,11],[8,12],[2,14],[12,16]]);
// 4 activities: [1,4], [5,7], [8,11], [12,16]`,
      "Sorting dominates: O(n log n) time, O(1) extra space"
    ),
    scenarios: [
      sc(
        "Meeting rooms",
        "Book the most talks into one room.",
        "Earliest-finish order is the standard optimal policy."
      ),
      sc(
        "Machine time",
        "Schedule as many jobs as possible on one machine.",
        "The greedy choice leaves maximum slack."
      ),
      sc(
        "Personal calendar",
        "Fit the most events into a day.",
        "Rejecting late-finishing events frees the afternoon."
      ),
    ],
    keyPoints: [
      "Sort by finish time, not start",
      "Accept when start ≥ last finish",
      "Greedy is optimal for this problem",
    ],
    tip:
      "Explain why earliest finish works: it leaves the most room for everything after it.",
    diagram: flow("Activity selection", [
      ["Sort by finish", "Earliest ending activities first."],
      ["Take the first", "It can never hurt to accept it."],
      ["Check the next", "Accept if it starts after the last finish."],
      ["Skip overlaps", "Rejected activities free up time."],
      ["Repeat", "One linear pass after sorting."],
    ]),
  },
  {
    topic: "Fractional knapsack",
    prompt:
      "How is the fractional knapsack solved greedily, and why does it differ from 0/1 knapsack?",
    summary:
      "Sort items by value per unit weight and take as much as fits, splitting the last item; the fractional version is greedy-solvable, the 0/1 version is not.",
    analogy:
      "Buying rice by the kilo: you can take a partial scoop, so the best value-per-kilo always wins.",
    explanation: [
      "Because items are divisible, the optimal solution always fills capacity with the highest density first. Any leftover capacity goes to a fraction of the next item.",
      "In 0/1 knapsack an item is all-or-nothing, so a high-density item can crowd out a better combination; that problem needs dynamic programming.",
    ],
    example: ex(
      "Density ordering",
      `function fractionalKnapsack(items, capacity) {
  // items: { weight, value }
  const sorted = [...items].sort(
    (a, b) => b.value / b.weight - a.value / a.weight
  );

  let total = 0;
  let remaining = capacity;

  for (const { weight, value } of sorted) {
    if (remaining <= 0) break;
    const take = Math.min(weight, remaining);
    total += (take / weight) * value;
    remaining -= take;
  }
  return total;
}

fractionalKnapsack(
  [{ weight: 10, value: 60 }, { weight: 20, value: 100 }, { weight: 30, value: 120 }],
  50
); // 240`,
      "O(n log n) time; the last item may be split"
    ),
    scenarios: [
      sc(
        "Bulk materials",
        "Load a truck with divisible goods.",
        "Value density ordering maximises total value."
      ),
      sc(
        "Budget allocation",
        "Spend a budget across divisible investments.",
        "Fractional spending makes the greedy choice valid."
      ),
      sc(
        "Contrast interview",
        "Explain why 0/1 knapsack needs DP.",
        "Indivisibility breaks the greedy exchange argument."
      ),
    ],
    keyPoints: [
      "Sort by value / weight",
      "Split the final item",
      "0/1 knapsack is not greedy-solvable",
    ],
    tip:
      "State the divisibility assumption first. It is the entire reason the greedy algorithm is correct.",
  },
  {
    topic: "Job sequencing",
    prompt:
      "How do you schedule jobs with deadlines to maximise profit when each job takes one unit of time?",
    summary:
      "Sort jobs by profit descending, then place each job in the latest free slot at or before its deadline; the result is the maximum profit subset.",
    analogy:
      "Book the most valuable jobs first, each as late as possible so earlier slots stay open for other urgent work.",
    explanation: [
      "Placing a job as late as its deadline keeps earlier slots available, which is the exchange argument behind correctness.",
      "A simple implementation scans slots backwards per job: O(n × maxDeadline). A DSU or a sorted set over free slots reduces it to O(n log n).",
    ],
    example: ex(
      "Latest free slot",
      `function jobSequencing(jobs) {
  // jobs: { id, deadline, profit }
  const sorted = [...jobs].sort((a, b) => b.profit - a.profit);
  const maxDeadline = Math.max(...sorted.map((j) => j.deadline));
  const slots = new Array(maxDeadline + 1).fill(null);

  let profit = 0;
  for (const job of sorted) {
    for (let t = job.deadline; t >= 1; t--) {
      if (slots[t] === null) {
        slots[t] = job.id;
        profit += job.profit;
        break;
      }
    }
  }
  return { profit, slots: slots.slice(1).filter(Boolean) };
}

jobSequencing([
  { id: "a", deadline: 2, profit: 100 },
  { id: "b", deadline: 1, profit: 19 },
  { id: "c", deadline: 2, profit: 27 },
  { id: "d", deadline: 1, profit: 25 },
  { id: "e", deadline: 3, profit: 15 },
]); // profit 142, jobs a, c, e`,
      "O(n²) with slot scanning; O(n log n) with DSU"
    ),
    scenarios: [
      sc(
        "Ad campaigns",
        "Each campaign must run before a deadline.",
        "Value-first scheduling maximises total revenue."
      ),
      sc(
        "Batch processing",
        "Run the most important batches before cut-off.",
        "Latest-slot placement preserves urgent capacity."
      ),
      sc(
        "Distributed queues",
        "Pick the highest-value work that fits.",
        "Deadline-aware greedy beats naive FIFO for profit."
      ),
    ],
    keyPoints: [
      "Sort by profit descending",
      "Place each job as late as possible",
      "One unit of time per job",
    ],
    tip:
      "Mention that placing late is a deliberate choice, not an accident. It is the proof of optimality.",
  },
  {
    topic: "Interval scheduling",
    prompt:
      "How does interval scheduling differ from activity selection, and what if intervals have weights?",
    summary:
      "Unweighted interval scheduling maximises the count using earliest finish; weighted interval scheduling maximises total weight and needs dynamic programming.",
    analogy:
      "Picking the most shifts is counting; picking the most pay is weighted, and a lucrative shift can outweigh several small ones.",
    explanation: [
      "The unweighted case is greedy because all intervals have equal value. The weighted case has no such exchange property — a heavy interval can replace several light ones.",
      "Weighted interval scheduling sorts by finish and uses DP with binary search to find the last non-overlapping interval, giving O(n log n).",
    ],
    example: ex(
      "When greedy stops working",
      `// Unweighted: earliest finish wins
// [1,3] [2,4] [3,5] -> pick [1,3], [3,5]

// Weighted: the heaviest single interval may beat many small ones
const jobs = [
  { start: 1, end: 3, weight: 5 },
  { start: 2, end: 4, weight: 6 },
  { start: 3, end: 5, weight: 5 },
];

// Greedy by finish would consider [1,3] (5) then [3,5] (5) = 10.
// But a weighted overlap can make the best answer a single job.
// Weighted interval scheduling solves it with DP:
//   best[i] = max(best[i-1], weight[i] + best[p(i)])
// where p(i) is the last interval that ends before i starts.`,
      "Equal weights → greedy; arbitrary weights → DP"
    ),
    scenarios: [
      sc(
        "Ad slots",
        "Maximise revenue from non-overlapping campaigns.",
        "Weights make this a DP problem, not a greedy one."
      ),
      sc(
        "Resource booking",
        "Choose the most valuable set of bookings.",
        "The DP handles heavy intervals that block several light ones."
      ),
      sc(
        "Interview trap",
        "A candidate applies earliest-finish to weighted input.",
        "Counterexample: one heavy interval can beat two light ones."
      ),
    ],
    keyPoints: [
      "Unweighted → greedy by finish",
      "Weighted → DP with p(i) predecessor",
      "Greedy fails when values differ",
    ],
    tip:
      "Say 'weighted changes the problem class' up front. It is the distinction interviewers test.",
  },
  {
    topic: "Minimum platforms",
    prompt:
      "How do you find the minimum number of platforms needed at a station?",
    summary:
      "The answer is the maximum number of trains present at once; sort arrivals and departures and sweep with two pointers.",
    analogy:
      "Count how many people are in a room at the busiest moment — that is the number of chairs you need.",
    explanation: [
      "Sort arrivals and departures separately. Advance the arrival pointer when a train arrives before the next departure, incrementing the count; otherwise a train leaves and the count drops.",
      "The maximum simultaneous count is the answer. Treat a departure equal to an arrival as a departure first so the platform is freed.",
    ],
    example: ex(
      "Two-pointer sweep",
      `function minPlatforms(arrivals, departures) {
  const arr = [...arrivals].sort((a, b) => a - b);
  const dep = [...departures].sort((a, b) => a - b);

  let platforms = 0;
  let maxPlatforms = 0;
  let i = 0, j = 0;

  while (i < arr.length) {
    if (arr[i] <= dep[j]) {
      platforms++;          // a train arrives
      maxPlatforms = Math.max(maxPlatforms, platforms);
      i++;
    } else {
      platforms--;          // a train leaves
      j++;
    }
  }
  return maxPlatforms;
}

minPlatforms([900, 940, 950, 1100, 1500, 1800], [910, 1200, 1120, 1130, 1900, 2000]);
// 3`,
      "O(n log n) for sorting, O(n) sweep"
    ),
    scenarios: [
      sc(
        "Railway planning",
        "Size a station's platform count.",
        "Peak concurrency is the required capacity."
      ),
      sc(
        "Server capacity",
        "Count simultaneous connections.",
        "The same sweep sizes a connection pool."
      ),
      sc(
        "Event staffing",
        "How many staff are needed at peak?",
        "Intervals overlap exactly like train stays."
      ),
    ],
    keyPoints: [
      "Answer = peak concurrency",
      "Sort arrivals and departures separately",
      "Departure first on a tie",
    ],
    tip:
      "Handle equal times deliberately. Freeing the platform before boarding avoids overcounting by one.",
  },
  {
    topic: "Huffman coding",
    prompt: "How does Huffman coding build an optimal prefix code?",
    summary:
      "Repeatedly merge the two least frequent symbols into a parent node until one tree remains; frequent symbols end up with short codes.",
    analogy:
      "Give the shortest nicknames to the people you mention most often, and long names to the rare ones.",
    explanation: [
      "A min heap of nodes keyed by frequency drives the merges. Each merge creates a parent whose frequency is the sum of its children.",
      "The resulting tree gives prefix-free codes, so decoding is unambiguous. Total cost is O(n log n) with a heap.",
    ],
    example: ex(
      "Merge two smallest at a time",
      `function huffman(freqs) {
  // freqs: Map<char, count>
  const heap = [...freqs].map(([char, count]) => ({ char, count, left: null, right: null }));

  const popMin = () => {
    heap.sort((a, b) => a.count - b.count);
    return heap.shift();
  };

  while (heap.length > 1) {
    const a = popMin();
    const b = popMin();
    heap.push({ char: null, count: a.count + b.count, left: a, right: b });
  }

  const codes = new Map();
  (function walk(node, prefix) {
    if (!node) return;
    if (node.char !== null) {
      codes.set(node.char, prefix || "0");
      return;
    }
    walk(node.left, prefix + "0");
    walk(node.right, prefix + "1");
  })(heap[0], "");

  return codes;
}

huffman(new Map([["a", 5], ["b", 9], ["c", 12], ["d", 13], ["e", 16], ["f", 45]]));
// frequent symbols get the shortest bit strings`,
      "O(n log n) with a heap; optimal among prefix codes"
    ),
    scenarios: [
      sc(
        "File compression",
        "Shrink text with skewed letter frequencies.",
        "Frequent characters get short codes, saving bits."
      ),
      sc(
        "Network protocols",
        "Encode headers with known distributions.",
        "Prefix codes decode without separators."
      ),
      sc(
        "Storage formats",
        "Compress logs of repeated status values.",
        "Huffman beats fixed-width encoding when frequencies vary."
      ),
    ],
    keyPoints: [
      "Merge the two smallest frequencies",
      "Left = 0, right = 1",
      "Leaf-to-root path is the code, reversed",
    ],
    tip:
      "Emphasise prefix-free decoding. It is why the code works without delimiters.",
    diagram: flow("Huffman construction", [
      ["Count frequencies", "Each symbol is a leaf node."],
      ["Take two smallest", "Merge them under a new parent."],
      ["Parent frequency", "Sum of the two children."],
      ["Repeat", "Until one root remains."],
      ["Assign bits", "Left edge 0, right edge 1."],
    ]),
  },
  {
    topic: "Gas station",
    prompt:
      "How do you find the starting gas station that completes a circular route?",
    summary:
      "If total gas is at least total cost, a start exists; track the running tank and reset the candidate start whenever it goes negative.",
    analogy:
      "Walk a loop with a fuel can. If you run dry, no station you passed could have been the start, so begin again at the next one.",
    explanation: [
      "The total-difference check proves feasibility. The greedy reset works because any prefix that goes negative cannot be part of a valid start.",
      "One pass is enough: O(n) time and O(1) space, with the candidate start advanced past every failed segment.",
    ],
    example: ex(
      "Single pass with reset",
      `function canCompleteCircuit(gas, cost) {
  let total = 0;
  let tank = 0;
  let start = 0;

  for (let i = 0; i < gas.length; i++) {
    const gain = gas[i] - cost[i];
    total += gain;
    tank += gain;

    if (tank < 0) {
      start = i + 1;    // this segment cannot be part of a valid start
      tank = 0;
    }
  }
  return total >= 0 ? start : -1;
}

canCompleteCircuit([1,2,3,4,5], [3,4,5,1,2]); // 3
canCompleteCircuit([2,3,4], [3,4,3]);         // -1`,
      "O(n) time, O(1) space"
    ),
    scenarios: [
      sc(
        "Route planning",
        "Find a start that lets a vehicle finish a loop.",
        "The reset argument avoids trying every start."
      ),
      sc(
        "Budget cycles",
        "Find a phase where cash flow never goes negative.",
        "Total feasibility plus prefix reset is the same logic."
      ),
      sc(
        "Resource loops",
        "Start a cyclic process with enough buffer.",
        "One pass proves whether a valid entry point exists."
      ),
    ],
    keyPoints: [
      "Total gas ≥ total cost is necessary",
      "Reset start when the tank goes negative",
      "One pass suffices",
    ],
    tip:
      "Explain why a failed prefix cannot contain the answer. That is the whole greedy proof.",
  },
  {
    topic: "Jump game",
    prompt: "How do you decide whether you can reach the last index, and what is the minimum jumps version?",
    summary:
      "Track the farthest reachable index; if the current index passes it, you are stuck. For minimum jumps, use BFS-style level boundaries.",
    analogy:
      "Standing on stepping stones: each stone tells you how far you can leap, and you track the furthest point you can still land on.",
    explanation: [
      "Reachability is greedy: update `farthest = max(farthest, i + nums[i])`. If i > farthest, the end is unreachable.",
      "Minimum jumps uses the same scan with level boundaries: when i reaches the end of the current jump range, increment jumps and extend the range.",
    ],
    example: ex(
      "Reachability and minimum jumps",
      `function canJump(nums) {
  let farthest = 0;

  for (let i = 0; i < nums.length; i++) {
    if (i > farthest) return false;          // gap we cannot cross
    farthest = Math.max(farthest, i + nums[i]);
  }
  return true;
}

function minJumps(nums) {
  let jumps = 0;
  let currentEnd = 0;
  let farthest = 0;

  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === currentEnd) {                  // end of this jump range
      jumps++;
      currentEnd = farthest;
    }
  }
  return jumps;
}

canJump([2,3,1,1,4]);  // true
minJumps([2,3,1,1,4]); // 2`,
      "O(n) time, O(1) space for both"
    ),
    scenarios: [
      sc(
        "Game levels",
        "Decide whether a level is completable.",
        "Farthest-reach tracking answers reachability in one pass."
      ),
      sc(
        "Network hops",
        "Minimum relays to reach the destination.",
        "Level boundaries give the fewest jumps."
      ),
      sc(
        "Capacity planning",
        "Can the workload be covered by the current buffer?",
        "The same reach argument applies to any 'range from here' rule."
      ),
    ],
    keyPoints: [
      "Track the farthest reachable index",
      "Reachability fails at i > farthest",
      "Minimum jumps uses range boundaries",
    ],
    tip:
      "Separate the two questions. The yes/no version is simpler than the minimum-jumps version and interviewers often ask both.",
  },
  {
    topic: "Greedy proof techniques",
    prompt:
      "How do you prove a greedy algorithm is correct, and when should you distrust one?",
    summary:
      "Prove an exchange argument (a greedy choice can replace part of an optimal solution without making it worse) or a cut property; without such a proof, greedy is a guess.",
    analogy:
      "A greedy algorithm is a gamble. The proof is the receipt that says the bet always wins.",
    explanation: [
      "Exchange argument: take any optimal solution, swap in the greedy choice, and show it stays optimal. Interval scheduling and fractional knapsack both fit this pattern.",
      "Greedy fails when a locally best choice can block a better global combination, as in 0/1 knapsack or coin change with arbitrary denominations.",
    ],
    example: ex(
      "Where greedy breaks",
      `// Greedy coin change works for canonical systems:
// 1, 5, 10, 25 -> largest coin first is optimal.

// It fails for non-canonical systems:
// coins [1, 3, 4], amount 6
// greedy: 4 + 1 + 1 = 3 coins
// optimal: 3 + 3    = 2 coins
function greedyCoins(coins, amount) {
  const sorted = [...coins].sort((a, b) => b - a);
  let count = 0;
  let left = amount;
  for (const coin of sorted) {
    count += Math.floor(left / coin);
    left %= coin;
  }
  return left === 0 ? count : -1;
}`,
      "A counterexample is enough to disprove a greedy strategy"
    ),
    scenarios: [
      sc(
        "Algorithm design",
        "Choosing between greedy and DP.",
        "Try to prove exchange; if it fails, look for a counterexample."
      ),
      sc(
        "Code review",
        "A greedy shortcut looks plausible.",
        "Ask for the invariant or the exchange argument before approving."
      ),
      sc(
        "Interview",
        "You propose a greedy solution.",
        "State the proof in one sentence; that is what earns full marks."
      ),
    ],
    keyPoints: [
      "Exchange argument or cut property",
      "A counterexample disproves greedy",
      "Greedy needs a proof, not just intuition",
    ],
    tip:
      "Have two counterexamples ready: 0/1 knapsack and non-canonical coin change. They answer 'why not greedy?' instantly.",
    diagram: flow("Proving greedy", [
      ["State the choice", "What does greedy take at each step?"],
      ["Assume an optimal", "Take any optimal solution."],
      ["Exchange", "Replace part of it with the greedy choice."],
      ["Show no worse", "Prove the result is still optimal."],
      ["Conclude", "The greedy choice is safe."],
    ]),
  },
];

export default lessons;
