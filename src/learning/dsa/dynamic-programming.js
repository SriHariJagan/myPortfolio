import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Memoization",
    prompt: "What is memoization, and when does it turn exponential recursion into polynomial time?",
    summary:
      "Memoization caches the result of each distinct subproblem in a top-down recursion, so repeated work is computed once.",
    analogy:
      "A student who writes each solved exercise on a card and checks the cards before solving it again.",
    explanation: [
      "It applies when subproblems repeat (overlapping subproblems) and the answer depends only on the arguments (optimal substructure). Cache keyed by those arguments.",
      "The cost becomes the number of distinct states times the work per state. A naive Fibonacci drops from O(2ⁿ) to O(n) with n states.",
    ],
    example: ex(
      "Top-down cache",
      `function fib(n, memo = new Map()) {
  if (n <= 1) return n;
  if (memo.has(n)) return memo.get(n);

  const result = fib(n - 1, memo) + fib(n - 2, memo);
  memo.set(n, result);
  return result;
}

fib(40); // instant, instead of billions of calls`,
      "n distinct states; O(n) time and O(n) space"
    ),
    scenarios: [
      sc(
        "Expensive API calls",
        "The same lookup repeats with identical parameters.",
        "Cache by argument signature; invalidate when the data changes."
      ),
      sc(
        "Recursive parsers",
        "The same substring is parsed many times.",
        "Memoise on (start, end) to avoid exponential reparsing."
      ),
      sc(
        "Build tools",
        "A task graph recomputes unchanged nodes.",
        "Memoisation by input hash is the basis of incremental builds."
      ),
    ],
    keyPoints: [
      "Cache keyed by the full state",
      "Best when subproblems repeat",
      "Watch memory and cache invalidation",
    ],
    tip:
      "Say the states out loud: 'how many distinct arguments can this be called with?'. That number is your complexity.",
  },
  {
    topic: "Tabulation",
    prompt: "What is tabulation, and how do you choose the fill order?",
    summary:
      "Tabulation builds answers bottom-up in a table, filling every state from the smaller states it depends on.",
    analogy:
      "Filling a spreadsheet row by row: each cell is computed from cells you have already filled.",
    explanation: [
      "Define the table shape and the base row, then iterate in an order that guarantees dependencies are ready. Wrong order reads zeros.",
      "Tabulation usually avoids recursion depth and can be space-optimised by keeping only the rows you still need.",
    ],
    example: ex(
      "Bottom-up Fibonacci",
      `function fib(n) {
  if (n <= 1) return n;

  const dp = new Array(n + 1).fill(0);
  dp[1] = 1;

  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
  }
  return dp[n];
}

// space-optimised: only two previous values matter
function fibFast(n) {
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}`,
      "O(n) time; O(n) table or O(1) with rolling variables"
    ),
    scenarios: [
      sc(
        "Batch computations",
        "All answers for 0..n are needed.",
        "Bottom-up fills them in one sweep without recursion."
      ),
      sc(
        "Deep inputs",
        "Recursion would overflow the call stack.",
        "Tabulation uses heap memory and a loop."
      ),
      sc(
        "Space pressure",
        "Only the final value is required.",
        "Rolling variables reduce O(n) space to O(1)."
      ),
    ],
    keyPoints: [
      "Base cases fill the first row",
      "Iterate so dependencies are ready",
      "Optimise space by dropping unused rows",
    ],
    tip:
      "Draw the table and mark the dependency arrows. The correct loop order becomes obvious.",
    diagram: flow("Tabulation", [
      ["Define the table", "What does dp[i] (or dp[i][j]) mean?"],
      ["Fill the base", "Smallest inputs answered directly."],
      ["Order the loops", "Every dependency must be computed first."],
      ["Fill upward", "Each state reuses smaller states."],
      ["Read the answer", "Often dp[n] or dp[n][m]."],
    ]),
  },
  {
    topic: "State definition",
    prompt: "How do you choose the right DP state?",
    summary:
      "The state is the smallest set of values that makes the future independent of the past — enough information to decide the next transition and nothing more.",
    analogy:
      "A save file must contain everything needed to resume the game, but saving the entire history is wasteful.",
    explanation: [
      "Ask what a partial solution must remember. For LCS it is the pair of indices; for knapsack it is the item index and remaining capacity.",
      "A good state is both sufficient (no future ambiguity) and minimal (fewer states means less time and memory).",
    ],
    example: ex(
      "Same problem, different state sizes",
      `// LCS: state = (i, j) -> O(n * m)
// dp[i][j] = LCS length of a[0..i) and b[0..j)

// House robber: state = index i -> O(n)
// dp[i] = best loot from houses 0..i

// Knapsack: state = (item, capacity) -> O(n * W)
// dp[i][c] = best value using items 0..i with capacity c

// A bad state would include the whole chosen set,
// which makes the table exponential.`,
      "If two histories share a state but need different futures, the state is insufficient"
    ),
    scenarios: [
      sc(
        "Feature engineering",
        "A model needs enough context to predict.",
        "A DP state is the algorithmic version of the same idea."
      ),
      sc(
        "Cache design",
        "Two requests should share a cached result only if the state matches.",
        "The cache key is exactly the DP state."
      ),
      sc(
        "Interview clarity",
        "You cannot explain the recurrence.",
        "Usually the state definition is vague; fix it first."
      ),
    ],
    keyPoints: [
      "State must capture all relevant history",
      "Minimal state keeps the table small",
      "Name the state in one sentence before coding",
    ],
    tip:
      "Say 'dp[i][j] is the ...' in plain English. If that sentence is unclear, the code will be wrong.",
  },
  {
    topic: "State transitions",
    prompt: "How do you derive and validate a DP transition?",
    summary:
      "A transition expresses the current state as the best (or count) of a few smaller states plus the local decision; it must cover every allowed choice exactly once.",
    analogy:
      "Each move in a board game must come from a legal previous position; missing a move loses solutions, duplicating one double-counts.",
    explanation: [
      "List the last decision. For climbing stairs it is 'arrived by a 1-step or a 2-step'. For edit distance it is match, insert, delete or replace.",
      "Check completeness and disjointness: every case appears, and no case is counted twice. Then verify base cases make the first transitions valid.",
    ],
    example: ex(
      "Deriving a recurrence",
      `// Climbing stairs: last move was 1 or 2
// ways[i] = ways[i-1] + ways[i-2]

// House robber: skip or take the current house
// dp[i] = max(dp[i-1], dp[i-2] + value[i])

// Edit distance:
// if a[i-1] === b[j-1]: dp[i][j] = dp[i-1][j-1]
// else: 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])

function climbStairs(n) {
  if (n <= 2) return n;
  let prev = 1, curr = 2;
  for (let i = 3; i <= n; i++) {
    [prev, curr] = [curr, prev + curr];
  }
  return curr;
}`,
      "Each recurrence enumerates the last decision exactly once"
    ),
    scenarios: [
      sc(
        "Payment flows",
        "Count ways to make an amount with allowed operations.",
        "Transitions must cover every operation, not just the largest."
      ),
      sc(
        "Game scoring",
        "Maximise points with constrained moves.",
        "The last move defines the recurrence."
      ),
      sc(
        "Debugging wrong answers",
        "The DP returns too few solutions.",
        "A missing transition is the usual cause."
      ),
    ],
    keyPoints: [
      "Describe the last decision",
      "Cover all cases exactly once",
      "Check base cases support the first transition",
    ],
    tip:
      "Write the cases as a short list before the formula. Missing a case is the most common DP bug.",
  },
  {
    topic: "Fibonacci",
    prompt: "What does Fibonacci teach about dynamic programming?",
    summary:
      "Naive Fibonacci is exponential because of repeated subproblems; memoisation makes it O(n), and iteration makes it O(1) space.",
    analogy:
      "Recalculating the same bill from scratch every month instead of keeping the running total.",
    explanation: [
      "The recurrence F(n) = F(n-1) + F(n-2) has optimal substructure but overlapping subproblems. The recursion tree recomputes F(n-2) many times.",
      "Memoisation reduces it to n states. Since only two previous values are needed, rolling variables achieve O(1) space. Matrix exponentiation reaches O(log n).",
    ],
    example: ex(
      "Three versions",
      `function fibNaive(n) {            // O(2^n)
  return n <= 1 ? n : fibNaive(n - 1) + fibNaive(n - 2);
}

function fibDP(n) {                // O(n) time, O(n) space
  const dp = [0, 1];
  for (let i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
}

function fibFast(n) {              // O(n) time, O(1) space
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}`,
      "fib(40): naive ~1 billion calls; the loop is instant"
    ),
    scenarios: [
      sc(
        "Benchmarking recursion",
        "A recursive function times out.",
        "Check for repeated subproblems; Fibonacci is the canonical example."
      ),
      sc(
        "Growth modelling",
        "Populations or savings grow by two prior terms.",
        "The same recurrence applies with different constants."
      ),
      sc(
        "Interview warm-up",
        "Explain DP in two minutes.",
        "Fibonacci shows recursion, memoisation and space optimisation in one problem."
      ),
    ],
    keyPoints: [
      "Naive is O(2ⁿ) due to overlap",
      "Memoisation gives O(n)",
      "Only two values are needed for O(1) space",
    ],
    tip:
      "Use Fibonacci to explain the difference between overlapping subproblems and divide-and-conquer. It is the clearest example.",
  },
  {
    topic: "Climbing stairs",
    prompt: "How many distinct ways are there to climb n stairs taking 1 or 2 steps?",
    summary:
      "The last move is either a 1-step or a 2-step, so ways(n) = ways(n-1) + ways(n-2) — Fibonacci with different base cases.",
    analogy:
      "Counting routes to the top floor when the lift stops at every floor and you may walk one or two flights.",
    explanation: [
      "Base cases: 1 way to climb 0 stairs (do nothing) and 1 way to climb 1 stair. Then each step builds on the two smaller answers.",
      "The count grows exponentially, so results overflow quickly in fixed-width languages. Arbitrary-precision or modulo arithmetic may be required.",
    ],
    example: ex(
      "Rolling two values",
      `function climbStairs(n) {
  if (n <= 2) return n;

  let oneBack = 2;   // ways(2)
  let twoBack = 1;   // ways(1)

  for (let i = 3; i <= n; i++) {
    const current = oneBack + twoBack;
    twoBack = oneBack;
    oneBack = current;
  }
  return oneBack;
}

climbStairs(5); // 8`,
      "O(n) time, O(1) space"
    ),
    scenarios: [
      sc(
        "UI navigation",
        "Count ways to advance through k screens with 1- or 2-screen jumps.",
        "The recurrence is identical."
      ),
      sc(
        "Tile laying",
        "Count tilings with 1×1 and 1×2 pieces.",
        "Domino tilings follow the same Fibonacci structure."
      ),
      sc(
        "Overflow handling",
        "n is large and answers exceed 64 bits.",
        "Apply a modulus during the DP to keep values bounded."
      ),
    ],
    keyPoints: [
      "Last move is 1 or 2 steps",
      "Base cases differ from Fibonacci",
      "Values grow exponentially",
    ],
    tip:
      "State the base cases explicitly. 'Zero stairs has one way' surprises people but makes the recurrence clean.",
  },
  {
    topic: "House robber",
    prompt: "How do you maximise loot from houses when adjacent houses cannot both be robbed?",
    summary:
      "At each house choose between skipping it (keep the previous best) or robbing it (previous-previous best plus its value).",
    analogy:
      "Pick the most valuable houses on a street, but never two next-door neighbours.",
    explanation: [
      "The state is the best loot up to house i. The transition is max(skip, rob), which needs only two previous values.",
      "This is the classic adjacent-constraint DP; the circular-street variant forces a choice about the first and last house.",
    ],
    example: ex(
      "Take or skip",
      `function rob(houses) {
  let twoBack = 0;   // best up to i-2
  let oneBack = 0;   // best up to i-1

  for (const value of houses) {
    const take = twoBack + value;
    const skip = oneBack;
    twoBack = oneBack;
    oneBack = Math.max(skip, take);
  }
  return oneBack;
}

rob([2, 7, 9, 3, 1]); // 12 (houses 2, 9, 1)`,
      "O(n) time, O(1) space"
    ),
    scenarios: [
      sc(
        "Ad placement",
        "Choose non-adjacent slots to maximise revenue.",
        "Same constraint and recurrence."
      ),
      sc(
        "Server maintenance",
        "Do not take adjacent nodes offline simultaneously.",
        "The DP maximises savings under an adjacency rule."
      ),
      sc(
        "Circular streets",
        "First and last houses are adjacent.",
        "Run the linear DP twice: exclude first, then exclude last."
      ),
    ],
    keyPoints: [
      "State: best up to i",
      "Transition: max(skip, take + best up to i-2)",
      "Two variables suffice",
    ],
    tip:
      "For the circular variant, explain the two runs. It is the standard follow-up and shows you understand the boundary.",
  },
  {
    topic: "0/1 knapsack",
    prompt: "How does 0/1 knapsack work, and why must capacity iterate downwards in 1D?",
    summary:
      "Each item is taken or not; dp[c] is the best value with capacity c, and the 1D loop runs capacity descending so an item is used at most once.",
    analogy:
      "Pack a bag once per item: after deciding on an item, you never return to it.",
    explanation: [
      "The 2D state is (item index, capacity). The 1D optimisation keeps one row, but iterating capacity upward would let the same item be reused.",
      "Complexity is O(n × W) time and O(W) space with the 1D table. The value is an upper bound when W is large and weights are small.",
    ],
    example: ex(
      "Descending capacity",
      `function knapsack(weights, values, capacity) {
  const dp = new Array(capacity + 1).fill(0);

  for (let i = 0; i < weights.length; i++) {
    for (let c = capacity; c >= weights[i]; c--) {
      dp[c] = Math.max(dp[c], dp[c - weights[i]] + values[i]);
    }
  }
  return dp[capacity];
}

knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7); // 9`,
      "Descending c prevents reusing the same item"
    ),
    scenarios: [
      sc(
        "Cargo loading",
        "Maximise value under a weight limit.",
        "Items cannot be split, so DP is required."
      ),
      sc(
        "Budget selection",
        "Choose projects under a fixed budget.",
        "Each project is in or out."
      ),
      sc(
        "Interview contrast",
        "Why not greedy here?",
        "A high-density item can block a better pair; only DP explores both."
      ),
    ],
    keyPoints: [
      "State: index and capacity",
      "1D loop runs capacity descending",
      "O(n × W) pseudo-polynomial",
    ],
    tip:
      "Explain the descending loop with one example. It is the most-asked detail about knapsack code.",
    diagram: flow("0/1 knapsack 1D", [
      ["Start", "dp[c] = 0 for every capacity."],
      ["Next item", "Consider weight w and value v."],
      ["Loop c down", "From capacity to w."],
      ["Update", "dp[c] = max(dp[c], dp[c-w] + v)."],
      ["Why down?", "Smaller states are still from before this item."],
    ]),
  },
  {
    topic: "Unbounded knapsack",
    prompt: "How does unbounded knapsack differ from 0/1, and how does the loop change?",
    summary:
      "Items may be reused, so the 1D capacity loop runs upward, allowing a state to build on itself.",
    analogy:
      "A buffet: you may take the same dish as many times as you like.",
    explanation: [
      "Iterating capacity ascending means dp[c - w] may already include the current item, which is exactly the reuse semantics.",
      "The same structure solves coin change (min coins or count combinations) when the outer loop is items and the inner loop is capacity.",
    ],
    example: ex(
      "Ascending capacity",
      `function unboundedKnapsack(weights, values, capacity) {
  const dp = new Array(capacity + 1).fill(0);

  for (let i = 0; i < weights.length; i++) {
    for (let c = weights[i]; c <= capacity; c++) {   // upward
      dp[c] = Math.max(dp[c], dp[c - weights[i]] + values[i]);
    }
  }
  return dp[capacity];
}

unboundedKnapsack([1, 3, 4, 5], [1, 4, 5, 7], 7); // 10 (two 3s + one 1?)`,
      "Upward c allows the same item repeatedly"
    ),
    scenarios: [
      sc(
        "Cutting stock",
        "Cut lengths from a rod for maximum value.",
        "Pieces can repeat, so the unbounded form applies."
      ),
      sc(
        "Resource refills",
        "Buy any number of each bundle.",
        "Ascending capacity models unlimited supply."
      ),
      sc(
        "Coin systems",
        "Minimum coins or number of combinations.",
        "The same loop shape with min or sum instead of max."
      ),
    ],
    keyPoints: [
      "Items are reusable",
      "Capacity loop runs upward",
      "Same table, different iteration direction",
    ],
    tip:
      "The direction of one loop decides 0/1 versus unbounded. Point at it when you explain.",
  },
  {
    topic: "Coin change",
    prompt: "How do you compute the minimum coins for an amount, and how does counting combinations differ?",
    summary:
      "For minimum coins, dp[a] = 1 + min(dp[a - coin]); for counting combinations, dp[a] += dp[a - coin] with coins in the outer loop.",
    analogy:
      "Making change with the fewest coins versus counting all the ways to make the same amount.",
    explanation: [
      "Minimum coins is a shortest-path style DP; unreachable amounts stay at infinity. Counting combinations requires coin-major loop order so [1,2] and [2,1] are not double-counted.",
      "Coin-major counts combinations; amount-major counts permutations. That single ordering choice changes the meaning of the answer.",
    ],
    example: ex(
      "Min coins vs combinations",
      `function minCoins(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;

  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a && dp[a - coin] + 1 < dp[a]) {
        dp[a] = dp[a - coin] + 1;
      }
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}

function countCombinations(coins, amount) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;

  for (const coin of coins) {          // coin-major
    for (let a = coin; a <= amount; a++) {
      dp[a] += dp[a - coin];
    }
  }
  return dp[amount];
}

minCoins([1, 2, 5], 11);          // 3
countCombinations([1, 2, 5], 5);  // 4`,
      "Coin-major counts combinations; amount-major counts permutations"
    ),
    scenarios: [
      sc(
        "Cash dispensing",
        "Use the fewest notes for a withdrawal.",
        "Minimum-coin DP handles any denomination set."
      ),
      sc(
        "Payment splits",
        "Count distinct ways to settle an amount.",
        "Coin-major ordering avoids double-counting."
      ),
      sc(
        "Inventory bundles",
        "Count bundle combinations that fit a budget.",
        "The same table with sum instead of min."
      ),
    ],
    keyPoints: [
      "Infinity marks unreachable amounts",
      "Coin-major counts combinations",
      "Ordering changes the semantics",
    ],
    tip:
      "Ask 'combinations or permutations?' before writing the loops. That question determines the nesting order.",
  },
  {
    topic: "Longest common subsequence",
    prompt: "How do you compute the longest common subsequence of two strings?",
    summary:
      "dp[i][j] is the LCS length of the first i and j characters; equal characters extend the diagonal, otherwise take the best skip.",
    analogy:
      "Two edited drafts: keep the sentences that survive in order, skipping anything cut from either side.",
    explanation: [
      "If the last characters match, they belong to some LCS and the answer is 1 + dp[i-1][j-1]. Otherwise at least one is unused, so take max(dp[i-1][j], dp[i][j-1]).",
      "The table is O(n × m) time and space; two rows or Hirschberg's algorithm reduce space. Backtracking the table reconstructs the subsequence.",
    ],
    example: ex(
      "Match or skip",
      `function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0)
  );

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

lcs("ABCBDAB", "BDCABA"); // 4 ("BCBA")`,
      "O(n × m) time and space"
    ),
    scenarios: [
      sc(
        "Diff tools",
        "Show which lines survived between versions.",
        "LCS is the backbone of file diff algorithms."
      ),
      sc(
        "DNA alignment",
        "Measure similarity between sequences.",
        "Subsequence alignment tolerates insertions and deletions."
      ),
      sc(
        "Plagiarism detection",
        "Find shared ordered fragments.",
        "LCS length is a similarity signal."
      ),
    ],
    keyPoints: [
      "Match extends the diagonal",
      "Mismatch takes the best skip",
      "Backtrack to recover the sequence",
    ],
    tip:
      "Distinguish LCS from longest common substring. The substring version resets on mismatch.",
  },
  {
    topic: "Longest increasing subsequence",
    prompt: "How do you find the longest strictly increasing subsequence, and how do you get O(n log n)?",
    summary:
      "The O(n²) DP extends every earlier smaller element; the O(n log n) patience method keeps the smallest possible tail for each length.",
    analogy:
      "Build piles of cards: place each card on the leftmost pile whose top is larger, keeping the smallest possible top for every pile height.",
    explanation: [
      "dp[i] = 1 + max(dp[j]) for j < i with nums[j] < nums[i]. That is O(n²) and reconstructs the sequence easily.",
      "Patience sorting maintains tails[] where tails[k] is the smallest tail of any increasing subsequence of length k+1. Binary search gives O(n log n).",
    ],
    example: ex(
      "Both approaches",
      `function lisDP(nums) {                    // O(n^2)
  const dp = new Array(nums.length).fill(1);
  let best = 0;

  for (let i = 0; i < nums.length; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
    }
    best = Math.max(best, dp[i]);
  }
  return best;
}

function lisFast(nums) {                  // O(n log n)
  const tails = [];

  for (const value of nums) {
    let lo = 0, hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < value) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = value;                    // replace or extend
  }
  return tails.length;
}

lisFast([10, 9, 2, 5, 3, 7, 101, 18]); // 4`,
      "The tails array is not the LIS itself, only its lengths"
    ),
    scenarios: [
      sc(
        "Trend detection",
        "Longest run of improving metrics.",
        "LIS captures increasing subsequences with gaps allowed."
      ),
      sc(
        "Version ordering",
        "Longest compatible upgrade path.",
        "The O(n log n) version handles large catalogues."
      ),
      sc(
        "Russian doll envelopes",
        "Sort one dimension and LIS the other.",
        "A classic 2D reduction to LIS."
      ),
    ],
    keyPoints: [
      "O(n²) DP is easy to reconstruct",
      "Patience keeps the smallest tail per length",
      "Binary search gives O(n log n)",
    ],
    tip:
      "Clarify strictly increasing vs non-decreasing. It changes the binary search comparison.",
    diagram: flow("Patience LIS", [
      ["For each value", "Find the leftmost tail ≥ value."],
      ["Replace or append", "Overwrite that tail, or add a new pile."],
      ["Invariant", "tails[k] is the smallest tail of length k+1."],
      ["Answer", "The number of piles."],
    ]),
  },
  {
    topic: "Edit distance",
    prompt: "How do you compute the minimum edits to transform one string into another?",
    summary:
      "dp[i][j] is the edit distance between prefixes; equal characters cost nothing, otherwise take 1 + min(insert, delete, replace).",
    analogy:
      "Editing a document into a target version, where every keystroke, deletion or substitution counts as one change.",
    explanation: [
      "Insertion moves down (i, j-1), deletion moves left (i-1, j), replacement moves diagonally. Base rows handle the empty string.",
      "Time and space are O(n × m). Backtracking the table recovers the edit script, which is what spell checkers show.",
    ],
    example: ex(
      "Three operations",
      `function editDistance(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () =>
    new Array(m + 1).fill(0)
  );

  for (let i = 0; i <= n; i++) dp[i][0] = i;   // deletions
  for (let j = 0; j <= m; j++) dp[0][j] = j;   // insertions

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(
          dp[i - 1][j],      // delete
          dp[i][j - 1],      // insert
          dp[i - 1][j - 1]   // replace
        );
      }
    }
  }
  return dp[n][m];
}

editDistance("kitten", "sitting"); // 3`,
      "O(n × m) time and space"
    ),
    scenarios: [
      sc(
        "Spell checking",
        "Suggest corrections within a small edit distance.",
        "The DP gives the exact distance; candidates are filtered first."
      ),
      sc(
        "Fuzzy matching",
        "Match user input to known commands.",
        "Tolerance for typos improves UX."
      ),
      sc(
        "Bioinformatics",
        "Measure sequence similarity.",
        "Weighted variants model substitution costs."
      ),
    ],
    keyPoints: [
      "Base rows are lengths",
      "Equal characters are free",
      "Replace is diagonal, insert and delete are orthogonal",
    ],
    tip:
      "Draw the three arrows out of a cell. Confusing insert and delete directions is the usual error.",
  },
  {
    topic: "Matrix chain multiplication",
    prompt: "How do you find the cheapest way to parenthesise a chain of matrix multiplications?",
    summary:
      "Interval DP: dp[i][j] is the minimum cost to multiply matrices i..j, trying every split k between them.",
    analogy:
      "Choosing the order of nested brackets in a long product — the maths is the same, the cost is not.",
    explanation: [
      "The cost of multiplying a p×q by a q×r matrix is p×q×r. For a split at k, cost = dp[i][k] + dp[k+1][j] + p[i-1]×p[k]×p[j].",
      "Iterate by increasing chain length so shorter intervals are ready. Complexity is O(n³) time and O(n²) space.",
    ],
    example: ex(
      "Interval DP",
      `function matrixChain(p) {
  // p has n+1 dimensions; matrix i is p[i-1] x p[i]
  const n = p.length - 1;
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      dp[i][j] = Infinity;

      for (let k = i; k < j; k++) {
        const cost =
          dp[i][k] + dp[k + 1][j] + p[i] * p[k + 1] * p[j + 1];
        dp[i][j] = Math.min(dp[i][j], cost);
      }
    }
  }
  return dp[0][n - 1];
}

matrixChain([10, 30, 5, 60]); // 4500`,
      "O(n^3) time, O(n^2) space"
    ),
    scenarios: [
      sc(
        "Query planning",
        "Join tables in the cheapest order.",
        "Database optimisers solve a matrix-chain-style problem."
      ),
      sc(
        "Graphics pipelines",
        "Compose transformation matrices cheaply.",
        "Parenthesisation changes the operation count."
      ),
      sc(
        "Compiler optimisation",
        "Reorder associative operations.",
        "Interval DP chooses the best grouping."
      ),
    ],
    keyPoints: [
      "State is an interval [i, j]",
      "Try every split k",
      "Fill by increasing length",
    ],
    tip:
      "State the multiplication cost formula first. Without it the recurrence is unreadable.",
    diagram: flow("Interval DP", [
      ["Length 1", "Single matrices cost 0."],
      ["Length 2", "One split, one multiplication."],
      ["Longer", "Try every split k inside the interval."],
      ["Order", "Compute short intervals before long ones."],
      ["Answer", "dp[0][n-1]."],
    ]),
  },
  {
    topic: "Partition problems",
    prompt: "How do you solve partition problems such as equal-sum subsets or palindrome partitioning?",
    summary:
      "Reduce to a known DP: equal-sum partition is subset sum with target total/2; palindrome partitioning is interval DP counting cuts.",
    analogy:
      "Splitting a bill evenly, or cutting a string into the fewest palindromic pieces.",
    explanation: [
      "Equal-sum partition requires an even total and a subset summing to half. A boolean subset-sum DP answers it in O(n × target).",
      "Palindrome partitioning precomputes which substrings are palindromes, then dp[i] = min cuts for the prefix, trying every palindromic suffix.",
    ],
    example: ex(
      "Equal sum and minimum cuts",
      `function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;

  const target = total / 2;
  const dp = new Array(target + 1).fill(false);
  dp[0] = true;

  for (const value of nums) {
    for (let s = target; s >= value; s--) {
      if (dp[s - value]) dp[s] = true;
    }
  }
  return dp[target];
}

function minPalindromeCuts(text) {
  const n = text.length;
  const isPal = Array.from({ length: n }, () => new Array(n).fill(false));

  for (let i = n - 1; i >= 0; i--) {
    for (let j = i; j < n; j++) {
      isPal[i][j] = text[i] === text[j] && (j - i < 2 || isPal[i + 1][j - 1]);
    }
  }

  const dp = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    if (isPal[0][i]) { dp[i] = 0; continue; }
    dp[i] = Infinity;
    for (let j = 0; j < i; j++) {
      if (isPal[j + 1][i]) dp[i] = Math.min(dp[i], dp[j] + 1);
    }
  }
  return dp[n - 1];
}`,
      "Both reduce to a simpler DP over a prefix or a target sum"
    ),
    scenarios: [
      sc(
        "Load balancing",
        "Split work into two equal halves.",
        "Subset sum to half the total decides feasibility."
      ),
      sc(
        "Text formatting",
        "Break text into palindromic lines.",
        "Interval DP minimises cuts."
      ),
      sc(
        "Fair division",
        "Divide assets evenly.",
        "Partition DP generalises to k equal parts with more state."
      ),
    ],
    keyPoints: [
      "Reduce to a known DP shape",
      "Even total is necessary for equal partition",
      "Precompute palindromes for cut problems",
    ],
    tip:
      "Always reduce to a named DP. Interviewers reward 'this is subset sum with target total/2' over ad-hoc code.",
  },
  {
    topic: "Grid DP",
    prompt: "How do you solve path-counting and path-cost problems on a grid?",
    summary:
      "Each cell depends on the cell above and the cell to the left; dp[i][j] is the number of paths or minimum cost to reach it.",
    analogy:
      "Walking a city grid where you can only move right or down, and each block has a toll.",
    explanation: [
      "For unique paths, dp[i][j] = dp[i-1][j] + dp[i][j-1] with the first row and column set to 1. For minimum cost, add the cell's cost to the smaller predecessor.",
      "Obstacles set the cell's value to 0 or infinity. Space can be reduced to one row by updating left to right.",
    ],
    example: ex(
      "Unique paths and minimum sum",
      `function uniquePaths(rows, cols) {
  const dp = new Array(cols).fill(1);
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      dp[c] += dp[c - 1];
    }
  }
  return dp[cols - 1];
}

function minPathSum(grid) {
  const dp = [...grid[0]];
  for (let c = 1; c < dp.length; c++) dp[c] += dp[c - 1];

  for (let r = 1; r < grid.length; r++) {
    dp[0] += grid[r][0];
    for (let c = 1; c < dp.length; c++) {
      dp[c] = Math.min(dp[c], dp[c - 1]) + grid[r][c];
    }
  }
  return dp[dp.length - 1];
}

uniquePaths(3, 7);              // 28
minPathSum([[1,3,1],[1,5,1],[4,2,1]]); // 7`,
      "O(rows × cols) time; O(cols) space with one row"
    ),
    scenarios: [
      sc(
        "Robot navigation",
        "Count routes or minimise travel cost.",
        "Right/down movement defines the recurrence."
      ),
      sc(
        "Game maps",
        "Find the cheapest path across terrain.",
        "Cell costs plug into the min recurrence."
      ),
      sc(
        "Dynamic programming on grids",
        "Obstacles block certain cells.",
        "Set blocked cells to zero or infinity."
      ),
    ],
    keyPoints: [
      "Depend on top and left",
      "First row and column are base cases",
      "One row suffices for space",
    ],
    tip:
      "Initialise the first row and column explicitly. Most grid DP bugs are base-row bugs.",
  },
  {
    topic: "Subset sum",
    prompt: "How do you decide whether a subset of numbers sums to a target?",
    summary:
      "Boolean DP over achievable sums: dp[s] is true if some subset reaches s; iterate target downwards for each number.",
    analogy:
      "A set of weights on a balance, asking whether some combination hits exactly the target.",
    explanation: [
      "The 1D table is the same shape as 0/1 knapsack with values replaced by reachability. Descending iteration prevents reusing a number.",
      "A bitset implementation shifts a bitmask per number, which is extremely fast in practice. Complexity is O(n × target).",
    ],
    example: ex(
      "Boolean reachability",
      `function subsetSum(nums, target) {
  const dp = new Array(target + 1).fill(false);
  dp[0] = true;

  for (const value of nums) {
    for (let s = target; s >= value; s--) {
      if (dp[s - value]) dp[s] = true;
    }
  }
  return dp[target];
}

subsetSum([3, 34, 4, 12, 5, 2], 9); // true (4 + 5)`,
      "O(n × target) time, O(target) space"
    ),
    scenarios: [
      sc(
        "Expense matching",
        "Find a subset of invoices matching a total.",
        "Subset sum decides exact matches."
      ),
      sc(
        "Capacity checks",
        "Can a set of items fill a container exactly?",
        "The boolean DP answers reachability."
      ),
      sc(
        "Cryptography puzzles",
        "Subset-sum is the basis of knapsack cryptosystems.",
        "Small instances are easy; large ones are hard."
      ),
    ],
    keyPoints: [
      "dp[s] = can some subset reach s",
      "Iterate target downwards",
      "Bitset speeds up the same recurrence",
    ],
    tip:
      "Connect it to partition: equal partition is subset sum to half the total. One idea unlocks both.",
  },
  {
    topic: "DP on trees",
    prompt: "How does dynamic programming work on a tree?",
    summary:
      "Solve each subtree bottom-up with postorder DFS, returning a small summary that the parent combines; the state usually includes a choice at the node.",
    analogy:
      "Each department reports a summary to its parent, who combines the reports without redoing the work below.",
    explanation: [
      "Because a tree has no cycles and each node has one parent, a postorder pass processes children before the parent. The return value encodes the best answer for that subtree.",
      "Classic states include take/skip for house robber on a tree, or diameter through a node using the two deepest child heights.",
    ],
    example: ex(
      "Take or skip on a tree",
      `function robTree(root) {
  // returns [bestIfSkipped, bestIfTaken]
  function dfs(node) {
    if (!node) return [0, 0];

    const [leftSkip, leftTake] = dfs(node.left);
    const [rightSkip, rightTake] = dfs(node.right);

    const skip = Math.max(leftSkip, leftTake) + Math.max(rightSkip, rightTake);
    const take = node.value + leftSkip + rightSkip;
    return [skip, take];
  }

  const [skip, take] = dfs(root);
  return Math.max(skip, take);
}`,
      "O(n) time; one postorder pass"
    ),
    scenarios: [
      sc(
        "Org restructuring",
        "Pick nodes with no parent-child conflict.",
        "Take/skip states model the constraint."
      ),
      sc(
        "Network upgrades",
        "Maximise benefit without adjacent upgrades.",
        "The same recurrence applies to any tree."
      ),
      sc(
        "Tree metrics",
        "Diameter, height or matching on a tree.",
        "Postorder summaries avoid repeated traversals."
      ),
    ],
    keyPoints: [
      "Postorder: children first",
      "Return a compact summary per subtree",
      "State often includes take/skip",
    ],
    tip:
      "Say 'the parent never revisits the subtree'. That is why tree DP is linear rather than quadratic.",
  },
  {
    topic: "DP on bitmasks",
    prompt: "How do bitmask DP problems represent subsets as states?",
    summary:
      "When n is small, a bitmask of chosen elements is the state; transitions add one element, giving O(2ⁿ × n) or O(2ⁿ × n²).",
    analogy:
      "A checklist of at most 20 items where each item is on or off, and the checklist itself is the state.",
    explanation: [
      "The mask encodes which elements are already used. dp[mask][i] often means 'visited set mask, currently at i', as in the Travelling Salesman DP.",
      "Complexity is exponential in n but independent of other dimensions, so it works for n up to about 20. Enumerate submasks with `mask & (mask - 1)`.",
    ],
    example: ex(
      "Travelling salesman DP",
      `function tsp(dist) {
  const n = dist.length;
  const full = (1 << n) - 1;
  const dp = Array.from({ length: 1 << n }, () =>
    new Array(n).fill(Infinity)
  );

  dp[1][0] = 0;   // start at city 0, only city 0 visited

  for (let mask = 1; mask <= full; mask++) {
    for (let last = 0; last < n; last++) {
      if (!(mask & (1 << last)) || dp[mask][last] === Infinity) continue;

      for (let next = 0; next < n; next++) {
        if (mask & (1 << next)) continue;
        const nextMask = mask | (1 << next);
        dp[nextMask][next] = Math.min(
          dp[nextMask][next],
          dp[mask][last] + dist[last][next]
        );
      }
    }
  }

  let best = Infinity;
  for (let last = 1; last < n; last++) {
    best = Math.min(best, dp[full][last] + dist[last][0]);
  }
  return best;
}`,
      "O(2ⁿ × n²) time; practical for n ≲ 20"
    ),
    scenarios: [
      sc(
        "Delivery routing",
        "Visit every stop exactly once and return.",
        "TSP bitmask DP is exact for small stop counts."
      ),
      sc(
        "Task assignment",
        "Assign n tasks to n workers.",
        "Mask tracks which tasks are assigned."
      ),
      sc(
        "Subset enumeration",
        "Iterate every subset of a small set.",
        "Masks are the natural representation."
      ),
    ],
    keyPoints: [
      "Mask = set of chosen elements",
      "Add one element per transition",
      "Exponential in n, so n must be small",
    ],
    tip:
      "Check the constraints first. If n ≤ 20, bitmask DP is often the intended solution; beyond that it is a trap.",
  },
  {
    topic: "DP on strings",
    prompt: "What patterns cover DP problems on two strings?",
    summary:
      "Most string DPs use a 2D table over prefixes, with transitions for match, skip and wildcard, plus careful base rows.",
    analogy:
      "Aligning two texts side by side and deciding, column by column, whether characters pair up, get skipped, or consume a wildcard.",
    explanation: [
      "LCS, edit distance and wildcard matching share the same table shape. Only the transition rules differ: match, replace, skip, or consume a star.",
      "Base rows encode empty-string cases: a pattern of stars can match an empty string only if every remaining pattern character is a star.",
    ],
    example: ex(
      "Wildcard matching",
      `function isMatch(text, pattern) {
  const n = text.length, m = pattern.length;
  const dp = Array.from({ length: n + 1 }, () =>
    new Array(m + 1).fill(false)
  );

  dp[0][0] = true;
  for (let j = 1; j <= m; j++) {
    if (pattern[j - 1] === "*") dp[0][j] = dp[0][j - 1];
  }

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const p = pattern[j - 1];
      if (p === text[i - 1] || p === "?") {
        dp[i][j] = dp[i - 1][j - 1];
      } else if (p === "*") {
        dp[i][j] = dp[i - 1][j] || dp[i][j - 1];
      }
    }
  }
  return dp[n][m];
}

isMatch("adceb", "*a*b"); // true`,
      "Star consumes zero characters (left) or one (up)"
    ),
    scenarios: [
      sc(
        "Routing rules",
        "Wildcard URL and command matching.",
        "The same table handles ? and * patterns."
      ),
      sc(
        "Search filters",
        "Match user queries with wildcards.",
        "Base-row handling of stars prevents false negatives."
      ),
      sc(
        "Input validation",
        "Glob-style file patterns.",
        "DP is robust where regex engines are overkill."
      ),
    ],
    keyPoints: [
      "2D table over prefixes",
      "Match consumes both; star consumes zero or one",
      "Base row depends on leading stars",
    ],
    tip:
      "Write the star transition as 'skip the star or consume one character'. It maps directly to dp[i][j-1] and dp[i-1][j].",
  },
];

export default lessons;
