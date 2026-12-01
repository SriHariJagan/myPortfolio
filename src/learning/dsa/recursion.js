import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Recursion trees",
    prompt:
      "What is a recursion tree, and how does it help you reason about a recursive solution?",
    summary:
      "A recursion tree draws every call as a node and every recursive call as an edge, exposing branching, depth and repeated work.",
    analogy:
      "It is the family tree of one function call — each branch is a smaller version of the same job until the base case.",
    explanation: [
      "Draw the root as the original call. Its children are the recursive calls it makes, and each level shows how the input shrinks.",
      "If the same subproblem appears in several places, the tree has overlapping work and memoisation or DP is the fix. If branches never repeat, it is pure divide-and-conquer or backtracking.",
    ],
    example: ex(
      "Same recurrence, different trees",
      `// Merge sort: n -> n/2, n/2 -> n/4 ... depth log n
function mergeSort(items) {
  if (items.length <= 1) return items;
  const mid = items.length >> 1;
  const left = mergeSort(items.slice(0, mid));
  const right = mergeSort(items.slice(mid));
  return merge(left, right);          // O(n) at each level
}

// Naive fib: fib(n) -> fib(n-1) + fib(n-2), depth n,
// and fib(n-2) appears in both branches (overlap).
function fib(n) {
  return n <= 1 ? n : fib(n - 1) + fib(n - 2);
}`,
      "Merge sort tree is balanced; Fibonacci tree is exponential and repetitive"
    ),
    scenarios: [
      sc(
        "Cost estimation",
        "A recursive parser splits input into halves and scans each piece.",
        "One O(n) level × log n levels explains the O(n log n) cost."
      ),
      sc(
        "Spotting repeated work",
        "A naive grid path counter recomputes the same cell many times.",
        "Repeated subtrees in the drawing prove memoisation will help."
      ),
      sc(
        "Heap tuning",
        "A recursive algorithm runs out of stack on deep input.",
        "Tree depth equals maximum call-stack depth; convert to iteration or cap it."
      ),
    ],
    keyPoints: [
      "Each node is one call, each edge a recursive call",
      "Depth is stack usage; width is branching",
      "Repeated subtrees signal overlapping subproblems",
    ],
    tip:
      "Draw two or three levels only. That is enough to see branching, depth and repetition without wasting time.",
    diagram: flow("Reading a recursion tree", [
      ["Root call", "Cost of the current invocation."],
      ["Children", "Each recursive call with a smaller input."],
      ["Level cost", "Sum of work across one depth."],
      ["Depth", "Shortest path to a base case."],
      ["Total", "Level cost × depth for balanced trees."],
    ]),
  },
  {
    topic: "Base conditions",
    prompt:
      "Why are base conditions critical, and how do you choose them correctly?",
    summary:
      "A base condition stops the recursion by handling the smallest input directly; missing or wrong base cases cause infinite calls or off-by-one answers.",
    analogy:
      "A staircase needs a ground floor. Without it, you keep stepping down forever.",
    explanation: [
      "Every recursive path must reach a base case. Define it for the empty input and the single-element input explicitly, then check the recursive step always moves toward it.",
      "Base cases are where most bugs live: returning 0 instead of 1, treating an empty tree as depth 1, or forgetting that a leaf is not the same as a null child.",
    ],
    example: ex(
      "Base case choices change the answer",
      `// Wrong: empty array handled, but a single element recurses forever
function sumBad(items) {
  return sumBad(items.slice(1)) + items[0];   // no base
}

// Correct: empty input returns the identity for addition
function sum(items) {
  if (items.length === 0) return 0;           // base
  return items[0] + sum(items.slice(1));
}

// Count nodes in a tree: null is 0, a leaf is 1
function countNodes(node) {
  if (node === null) return 0;                // base
  return 1 + countNodes(node.left) + countNodes(node.right);
}`,
      "Each base returns the identity value for its operation"
    ),
    scenarios: [
      sc(
        "Parsing",
        "A recursive descent parser hits the end of input.",
        "The empty-token base case returns an empty node instead of recursing."
      ),
      sc(
        "Tree algorithms",
        "Depth or sum must handle an empty subtree.",
        "Return 0 for sums and 0 (or -1) for height by a stated convention."
      ),
      sc(
        "Binary search",
        "The range can become empty.",
        "`lo > hi` is the base that stops and returns not-found."
      ),
    ],
    keyPoints: [
      "Every path must reach a base case",
      "Return the identity value for the operation",
      "Verify each call moves closer to the base",
    ],
    tip:
      "Write the base case first and test it alone. If the smallest input is correct, most recursion bugs disappear.",
  },
  {
    topic: "Subsets",
    prompt: "How do you generate all subsets of a set?",
    summary:
      "Each element is either included or excluded, giving 2ⁿ subsets; a DFS with an include/exclude branch generates them in O(n · 2ⁿ).",
    analogy:
      "For each item on a menu you decide yes or no; every combination of decisions is one possible order.",
    explanation: [
      "At index i, branch into 'take items[i]' and 'skip items[i]'. When i reaches the end, record the current path.",
      "The output size is exponential, so the cost is proportional to the output. Copying the path when recording is what makes it O(n) per subset.",
    ],
    example: ex(
      "Include / exclude recursion",
      `function subsets(nums) {
  const out = [];
  const path = [];

  function walk(i) {
    if (i === nums.length) {
      out.push([...path]);      // copy the current decision
      return;
    }
    path.push(nums[i]);         // include
    walk(i + 1);
    path.pop();                 // exclude
    walk(i + 1);
  }

  walk(0);
  return out;
}

subsets([1, 2]); // [[1,2],[1],[2],[]]`,
      "2ⁿ leaves; each leaf copies at most n values"
    ),
    scenarios: [
      sc(
        "Feature flags",
        "Every combination of toggles must be tested.",
        "Subset generation enumerates configurations systematically."
      ),
      sc(
        "Access control",
        "All permission groups for a set of roles.",
        "Include/exclude recursion enumerates each grant set once."
      ),
      sc(
        "Brute-force search",
        "A small instance is solved by trying all choices.",
        "For n ≤ 20, 2ⁿ enumeration is practical; beyond that prune."
      ),
    ],
    keyPoints: [
      "Two branches: include or exclude",
      "Copy the path at the leaf",
      "Output size is 2ⁿ",
    ],
    tip:
      "Say the complexity as O(n · 2ⁿ), not O(2ⁿ). The copy per subset is part of the cost.",
  },
  {
    topic: "Subsequences",
    prompt: "How do you generate all subsequences of a sequence?",
    summary:
      "A subsequence keeps the original order but may skip elements; the include/exclude recursion is the same as subsets, with duplicates removed by sorting and skipping equal siblings.",
    analogy:
      "A highlights reel: scenes stay in order, but you may cut some out.",
    explanation: [
      "Unlike a substring, a subsequence is not required to be contiguous. The generation is identical to subsets, because subsets of indices preserve order.",
      "For duplicate values, sort first and skip a branch when the current value equals the previous one at the same depth. That yields distinct subsequences.",
    ],
    example: ex(
      "Distinct subsequences of a string",
      `function subsequences(text) {
  const out = new Set();

  function walk(i, path) {
    if (i === text.length) {
      out.add(path.join(""));
      return;
    }
    path.push(text[i]);       // take
    walk(i + 1, path);
    path.pop();               // skip
    walk(i + 1, path);
  }

  walk(0, []);
  return [...out];
}

subsequences("ab"); // ["ab", "a", "b", ""] in some order`,
      "Order is preserved; 2ⁿ subsequences before deduplication"
    ),
    scenarios: [
      sc(
        "Text diffing",
        "Find shared ordered fragments between versions.",
        "Common subsequences model what survived an edit."
      ),
      sc(
        "Rule matching",
        "Check whether an event sequence contains an ordered pattern.",
        "Subsequence matching allows unrelated events in between."
      ),
      sc(
        "Test generation",
        "Generate input variants that keep relative order.",
        "Include/exclude recursion enumerates them all."
      ),
    ],
    keyPoints: [
      "Order preserved, gaps allowed",
      "Same recursion as subsets over indices",
      "Deduplicate for repeated values",
    ],
    tip:
      "Contrast with substrings in one sentence. Interviewers use the terms interchangeably by mistake.",
  },
  {
    topic: "Permutations",
    prompt: "How do you generate all permutations of a set of distinct values?",
    summary:
      "Fix one position at a time and recurse on the rest; a used[] array or in-place swaps both produce n! permutations.",
    analogy:
      "Seating guests: choose who sits in seat one, then arrange everyone left for the remaining seats.",
    explanation: [
      "The used[] version scans all values and picks an unused one at each depth, which is easy to reason about and works with duplicates after sorting.",
      "The swap version is in-place: swap position i with each later position, recurse, then swap back. It is faster but trickier to make duplicate-safe.",
    ],
    example: ex(
      "Used-array permutations",
      `function permutations(nums) {
  const out = [];
  const used = new Array(nums.length).fill(false);
  const path = [];

  function walk() {
    if (path.length === nums.length) {
      out.push([...path]);
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      path.push(nums[i]);
      walk();
      path.pop();
      used[i] = false;
    }
  }

  walk();
  return out;
}

permutations([1, 2, 3]); // 6 permutations`,
      "n! leaves; O(n) work per leaf"
    ),
    scenarios: [
      sc(
        "Route planning",
        "Try every visiting order for a small set of stops.",
        "n! grows fast, so pruning or heuristics are needed beyond ~10 stops."
      ),
      sc(
        "Test data",
        "Generate every ordering of a small workflow.",
        "Permutations cover all sequences."
      ),
      sc(
        "Anagram variants",
        "Produce all arrangements of letters.",
        "Sort and skip equal siblings to avoid duplicate outputs."
      ),
    ],
    keyPoints: [
      "Choose one element per depth",
      "used[] avoids reuse",
      "n! output dominates the cost",
    ],
    tip:
      "Mention duplicate handling proactively. A sorted array plus a skip rule is the standard follow-up.",
  },
  {
    topic: "Combinations",
    prompt: "How do you generate all k-element combinations of n values?",
    summary:
      "Pick values in increasing index order, stopping at depth k; the start index prevents duplicates and enforces order.",
    analogy:
      "Choosing a committee: once you pick a member, you only consider people after them on the list.",
    explanation: [
      "The recursion carries a start index; each level chooses a value at or after start, so [1,2] and [2,1] are never both produced.",
      "Prune when the remaining values cannot fill the remaining slots, which cuts whole branches early.",
    ],
    example: ex(
      "Start index and pruning",
      `function combine(n, k) {
  const out = [];
  const path = [];

  function walk(start) {
    if (path.length === k) {
      out.push([...path]);
      return;
    }
    // need (k - path.length) more from [start..n]
    const last = n - (k - path.length);
    for (let i = start; i <= last; i++) {
      path.push(i);
      walk(i + 1);
      path.pop();
    }
  }

  walk(1);
  return out;
}

combine(4, 2); // [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]`,
      "C(n, k) leaves; the loop bound prunes impossible branches"
    ),
    scenarios: [
      sc(
        "Test selection",
        "Choose k test cases from a suite.",
        "Combinations avoid testing the same set in a different order."
      ),
      sc(
        "Team building",
        "Enumerate every k-person team.",
        "Increasing index order guarantees uniqueness."
      ),
      sc(
        "Sampling",
        "Pick k items for a bundle.",
        "Pruning keeps large n practical for small k."
      ),
    ],
    keyPoints: [
      "Carry a start index",
      "Depth equals k",
      "Prune when slots cannot be filled",
    ],
    tip:
      "The loop bound `n - (k - depth)` looks cryptic but removes a huge number of dead branches. Explain it.",
  },
  {
    topic: "Combination Sum",
    prompt:
      "How do you find all combinations of candidates that sum to a target, with and without reuse?",
    summary:
      "Sort the candidates, recurse with a remaining target, and choose whether the next index may repeat the current value; prune when the value exceeds the remainder.",
    analogy:
      "Filling a budget with items: you can either take another of the same item or move on to the next.",
    explanation: [
      "For unlimited reuse, recurse with the same index i after taking candidates[i]. For single use, recurse with i + 1.",
      "Sorting enables pruning: once candidates[i] > remaining, every later candidate is also too large, so break.",
    ],
    example: ex(
      "Unlimited vs single use",
      `function combinationSum(candidates, target) {
  const sorted = [...candidates].sort((a, b) => a - b);
  const out = [];
  const path = [];

  function walk(start, remaining) {
    if (remaining === 0) {
      out.push([...path]);
      return;
    }
    for (let i = start; i < sorted.length; i++) {
      if (sorted[i] > remaining) break;     // prune sorted tail
      path.push(sorted[i]);
      walk(i, remaining - sorted[i]);       // i: reuse allowed
      path.pop();
    }
  }

  walk(0, target);
  return out;
}

combinationSum([2, 3, 6, 7], 7); // [[2,2,3],[7]]
// for single use pass i + 1 instead of i`,
      "Sorting turns a full scan into an early break"
    ),
    scenarios: [
      sc(
        "Budget allocation",
        "Find every set of purchases that exactly spends a budget.",
        "Reuse matches buying multiples of the same item."
      ),
      sc(
        "Coin combinations",
        "Enumerate ways to make an amount.",
        "Sorting and pruning keeps the search manageable."
      ),
      sc(
        "Resource planning",
        "Pick task sizes that sum to capacity.",
        "The single-use variant models each task once."
      ),
    ],
    keyPoints: [
      "Sort for pruning",
      "Reuse passes the same index; single use passes i + 1",
      "Break when the value exceeds the remainder",
    ],
    tip:
      "The `i` vs `i + 1` choice is the entire difference between the two variants. Say it explicitly.",
  },
  {
    topic: "N-Queens",
    prompt: "How does backtracking solve the N-Queens problem?",
    summary:
      "Place one queen per row, track occupied columns and both diagonals with sets, and undo each placement that leads to a conflict.",
    analogy:
      "Seating N guests so no two share a row, column or diagonal — you place one per row and retreat when a seat is attacked.",
    explanation: [
      "Rows are handled by recursion depth, so only columns and diagonals need tracking. A column is c; the diagonals are r - c and r + c.",
      "Each placement is O(1) to validate with sets, and the search visits only conflict-free prefixes. The answer count grows quickly but pruning keeps it tractable for small N.",
    ],
    example: ex(
      "Column and diagonal sets",
      `function solveNQueens(n) {
  const solutions = [];
  const cols = new Set();
  const diag1 = new Set();   // r - c
  const diag2 = new Set();   // r + c
  const board = [];

  function place(row) {
    if (row === n) {
      solutions.push([...board]);
      return;
    }
    for (let col = 0; col < n; col++) {
      if (cols.has(col) || diag1.has(row - col) || diag2.has(row + col)) {
        continue;
      }
      cols.add(col);
      diag1.add(row - col);
      diag2.add(row + col);
      board.push(col);

      place(row + 1);

      board.pop();
      cols.delete(col);
      diag1.delete(row - col);
      diag2.delete(row + col);
    }
  }

  place(0);
  return solutions;
}`,
      "Eight queens has 92 solutions; sets make each check O(1)"
    ),
    scenarios: [
      sc(
        "Scheduling conflicts",
        "Assign time slots so no two jobs share a resource.",
        "The same constraint-sets pattern rejects conflicts in O(1)."
      ),
      sc(
        "Puzzle engines",
        "Solve placement puzzles with attack rules.",
        "Backtracking with undo is the standard search."
      ),
      sc(
        "Interview favourite",
        "Explain pruning versus brute force.",
        "Without diagonal sets the search explores nⁿ arrangements."
      ),
    ],
    keyPoints: [
      "One queen per row by recursion depth",
      "Track columns, r - c and r + c",
      "Undo every placement on backtrack",
    ],
    tip:
      "The two diagonals are the trick. Explain why r - c and r + c are constant along a diagonal.",
    diagram: flow("N-Queens backtracking", [
      ["Row 0", "Try each column; all are free initially."],
      ["Place queen", "Mark column and both diagonals."],
      ["Recurse", "Move to the next row."],
      ["Conflict", "Skip a column that is attacked."],
      ["Undo", "Remove marks when returning."],
    ]),
  },
  {
    topic: "Sudoku solver",
    prompt: "How do you solve a Sudoku puzzle with backtracking?",
    summary:
      "Find the next empty cell, try digits 1–9 that do not violate row, column or box constraints, and backtrack when no digit works.",
    analogy:
      "Fill the grid like a careful pencil puzzle: write a number, continue, and erase when you get stuck.",
    explanation: [
      "Precompute sets for each row, column and 3×3 box so validity is O(1). Choose the empty cell with the fewest candidates (MRV) to shrink the search drastically.",
      "The recursive step fills one cell and undoes it on failure. A solved board returns true, which unwinds the whole recursion.",
    ],
    example: ex(
      "Constraint sets and backtracking",
      `function solveSudoku(board) {
  const rows = Array.from({ length: 9 }, () => new Set());
  const cols = Array.from({ length: 9 }, () => new Set());
  const boxes = Array.from({ length: 9 }, () => new Set());

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const v = board[r][c];
      if (v === 0) continue;
      rows[r].add(v);
      cols[c].add(v);
      boxes[Math.floor(r / 3) * 3 + Math.floor(c / 3)].add(v);
    }
  }

  function solve() {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] !== 0) continue;
        const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);

        for (let v = 1; v <= 9; v++) {
          if (rows[r].has(v) || cols[c].has(v) || boxes[b].has(v)) continue;

          board[r][c] = v;
          rows[r].add(v); cols[c].add(v); boxes[b].add(v);

          if (solve()) return true;

          board[r][c] = 0;
          rows[r].delete(v); cols[c].delete(v); boxes[b].delete(v);
        }
        return false;   // no digit fits this cell
      }
    }
    return true;        // no empty cell remains
  }

  solve();
  return board;
}`,
      "Validity is O(1); MRV ordering reduces the branching factor"
    ),
    scenarios: [
      sc(
        "Constraint solvers",
        "Assign values under rows/columns/boxes-style rules.",
        "Precomputed sets turn validation into lookups."
      ),
      sc(
        "Timetabling",
        "Place lessons without clashes.",
        "The same fill-validate-backtrack loop applies."
      ),
      sc(
        "Interview depth",
        "Handle a puzzle with many solutions.",
        "Return true on the first solution; collect all for enumeration."
      ),
    ],
    keyPoints: [
      "Track row, column and box sets",
      "Fill one empty cell per call",
      "Return true to unwind on success",
    ],
    tip:
      "Mention MRV: pick the most constrained cell. It is the difference between a demo and a fast solver.",
  },
  {
    topic: "Rat in a maze",
    prompt: "How do you find a path through a maze with backtracking?",
    summary:
      "From a cell, try each allowed direction, mark the cell visited, recurse, and unmark on failure; collect or return the first complete path.",
    analogy:
      "Exploring a maze with chalk: mark where you have been, and erase marks only when you backtrack.",
    explanation: [
      "The state is the current cell plus the path so far. A cell is valid when it is inside the grid, open, and not currently on the path.",
      "Marking visited during the call and unmarking after is what allows different routes to reuse a cell. If only existence matters, a permanent visited grid is enough.",
    ],
    example: ex(
      "DFS with visited and undo",
      `function findPath(maze, start, end) {
  const rows = maze.length;
  const cols = maze[0].length;
  const path = [];
  const seen = new Set();

  const key = (r, c) => r + "," + c;

  function walk(r, c) {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
    if (maze[r][c] === 1 || seen.has(key(r, c))) return false;

    path.push([r, c]);
    seen.add(key(r, c));

    if (r === end[0] && c === end[1]) return true;

    for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      if (walk(r + dr, c + dc)) return true;
    }

    path.pop();               // backtrack
    seen.delete(key(r, c));
    return false;
  }

  return walk(start[0], start[1]) ? path : null;
}`,
      "Existence uses a permanent visited set; enumerating paths needs undo"
    ),
    scenarios: [
      sc(
        "Robot navigation",
        "A robot finds any route through a grid.",
        "DFS returns the first path quickly."
      ),
      sc(
        "Game AI",
        "Explore reachable cells in a board.",
        "Flood-fill logic is the same traversal."
      ),
      sc(
        "Puzzle solving",
        "Count all distinct routes.",
        "Unmark on backtrack so routes can share cells."
      ),
    ],
    keyPoints: [
      "Bounds and blocked-cell checks first",
      "Mark during the call, unmark after",
      "Direction arrays keep code short",
    ],
    tip:
      "Ask whether you need any path or all paths. That decides between permanent visited and undo-on-backtrack.",
  },
  {
    topic: "Word search",
    prompt: "How do you check whether a word exists in a grid of letters?",
    summary:
      "Start a DFS from every cell matching the first letter, move in four directions, and mark cells visited during the current word before unmarking them.",
    analogy:
      "Tracing a word with a finger on a letter grid, lifting and retrying when a branch dead-ends.",
    explanation: [
      "The recursion tracks the index in the word. When the index reaches the end, the word exists.",
      "Cells cannot be reused within one word, so mark the cell temporarily (or mutate it) and restore it after the branch fails. That backtracking is the key step.",
    ],
    example: ex(
      "DFS with temporary marking",
      `function exist(board, word) {
  const rows = board.length;
  const cols = board[0].length;

  function search(r, c, i) {
    if (i === word.length) return true;
    if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
    if (board[r][c] !== word[i]) return false;

    const saved = board[r][c];
    board[r][c] = "#";          // block reuse in this path

    const found =
      search(r + 1, c, i + 1) ||
      search(r - 1, c, i + 1) ||
      search(r, c + 1, i + 1) ||
      search(r, c - 1, i + 1);

    board[r][c] = saved;        // restore on backtrack
    return found;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (search(r, c, 0)) return true;
    }
  }
  return false;
}`,
      "Worst case O(rows × cols × 4^len(word)) without pruning"
    ),
    scenarios: [
      sc(
        "Puzzle games",
        "Validate whether a player's word is on the board.",
        "DFS with backtracking matches the rules exactly."
      ),
      sc(
        "OCR verification",
        "Check whether a found string exists in a character grid.",
        "The same traversal works for any grid alphabet."
      ),
      sc(
        "Interview variant",
        "Find all words from a dictionary.",
        "A trie prunes impossible prefixes instead of restarting per word."
      ),
    ],
    keyPoints: [
      "Start from every matching cell",
      "Mark temporarily to prevent reuse",
      "Restore the cell on backtrack",
    ],
    tip:
      "Temporarily mutating the board is clean and allocation-free. Just make sure to restore it on every return path.",
  },
  {
    topic: "Branch and bound fundamentals",
    prompt: "What is branch and bound, and how does it prune a search?",
    summary:
      "Branch and bound explores choices like backtracking but uses a bound to discard any branch that cannot beat the best solution found so far.",
    analogy:
      "Shopping with a budget and a best offer so far: ignore any shop that cannot possibly beat it.",
    explanation: [
      "A bound is an optimistic estimate of the best result reachable from a partial solution. If that estimate is worse than the current best, the branch is safe to cut.",
      "A tighter bound prunes more but costs more to compute. The skill is choosing a bound that is cheap and still valid.",
    ],
    example: ex(
      "Pruning 0/1 knapsack with an upper bound",
      `function knapsack(items, capacity) {
  // items: { weight, value }, sorted by value/weight descending
  const sorted = [...items].sort(
    (a, b) => b.value / b.weight - a.value / a.weight
  );
  let best = 0;

  function bound(i, weight, value) {
    let optimistic = value;
    let remaining = capacity - weight;

    for (let j = i; j < sorted.length; j++) {
      if (sorted[j].weight <= remaining) {
        remaining -= sorted[j].weight;
        optimistic += sorted[j].value;
      } else {
        optimistic += (remaining / sorted[j].weight) * sorted[j].value;
        break;
      }
    }
    return optimistic;
  }

  function search(i, weight, value) {
    if (weight > capacity) return;
    best = Math.max(best, value);
    if (i === sorted.length || bound(i, weight, value) <= best) return;

    search(i + 1, weight + sorted[i].weight, value + sorted[i].value);
    search(i + 1, weight, value);
  }

  search(0, 0, 0);
  return best;
}`,
      "The fractional relaxation is an optimistic bound and prunes whole subtrees"
    ),
    scenarios: [
      sc(
        "Packing and loading",
        "Maximise value under a weight limit.",
        "The bound discards branches that cannot beat the current best."
      ),
      sc(
        "Scheduling",
        "Assign jobs to minimise cost within deadlines.",
        "A lower-bound estimate prunes expensive partial schedules."
      ),
      sc(
        "Search engines",
        "Explore the most promising states first.",
        "Best-first branch and bound combines a priority queue with bounds."
      ),
    ],
    keyPoints: [
      "Bound must be optimistic, never pessimistic",
      "Prune when bound ≤ current best (maximisation)",
      "Tighter bounds prune more but cost more",
    ],
    tip:
      "Say the word 'optimistic'. If the bound underestimates the possible gain, pruning throws away the optimal answer.",
    diagram: flow("Branch and bound", [
      ["Partial solution", "Track cost and remaining capacity."],
      ["Compute bound", "Best result this branch could still achieve."],
      ["Compare to best", "If it cannot win, prune the branch."],
      ["Branch", "Otherwise explore the child choices."],
      ["Update best", "Record any complete solution that improves."],
    ]),
  },
];

export default lessons;
