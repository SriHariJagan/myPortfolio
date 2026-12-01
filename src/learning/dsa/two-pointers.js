import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Opposite-direction pointers",
    prompt: "When do you use two pointers moving toward each other?",
    summary:
      "Opposite-direction pointers start at both ends and move inward, which works when the array is sorted or symmetry matters.",
    analogy:
      "Two people walk toward each other on a sorted street; each comparison tells one of them which way to step.",
    explanation: [
      "On a sorted array, sum comparisons decide which pointer moves: too small → move left forward; too large → move right back.",
      "The correctness depends on a monotonic property. Without sorting, there is no rule for which pointer to move.",
    ],
    example: ex(
      "Pair sum in a sorted array",
      `function pairSum(sorted, target) {
  let left = 0;
  let right = sorted.length - 1;

  while (left < right) {
    const sum = sorted[left] + sorted[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;
    else right--;
  }
  return null;
}

pairSum([1, 2, 4, 7, 11], 9); // [1, 3]`,
      "O(n) after sorting; O(1) extra space"
    ),
    scenarios: [
      sc(
        "Sorted price pairs",
        "Find two items whose prices sum to a budget.",
        "Two pointers avoid a second map and its memory."
      ),
      sc(
        "Palindrome checks",
        "Compare characters from both ends.",
        "The same inward movement validates symmetry in O(n)."
      ),
      sc(
        "Target difference",
        "Find a pair with a given absolute difference.",
        "Move the smaller side forward while maintaining the difference."
      ),
    ],
    keyPoints: [
      "Requires a monotonic or symmetric property",
      "Each step eliminates one candidate",
      "Usually O(n) time, O(1) space",
    ],
    tip:
      "Say why a pointer can move without losing a valid answer. That one sentence is the proof interviewers want.",
  },
  {
    topic: "Same-direction pointers",
    prompt: "How do same-direction (read/write) pointers work?",
    summary:
      "A fast reader scans while a slow writer fills the kept results, compacting or partitioning in one pass.",
    analogy:
      "One person reads every item; another writes only the keepers into a new pile.",
    explanation: [
      "The write pointer marks the end of the accepted prefix. Each accepted item is swapped or copied there and the pointer advances.",
      "This is the basis of remove-duplicates, move-zeroes and in-place filtering. Relative order is preserved if you copy forward.",
    ],
    example: ex(
      "Remove duplicates from a sorted array",
      `function dedupe(sorted) {
  if (sorted.length === 0) return 0;

  let write = 1;
  for (let read = 1; read < sorted.length; read++) {
    if (sorted[read] !== sorted[write - 1]) {
      sorted[write++] = sorted[read];
    }
  }
  return write;   // length of the unique prefix
}

const values = [1, 1, 2, 2, 3];
const n = dedupe(values);      // 3
values.slice(0, n);            // [1, 2, 3]`,
      "O(n) time and O(1) extra space"
    ),
    scenarios: [
      sc(
        "Log filtering",
        "Keep only lines that pass a rule.",
        "Read/write pointers compact in place without a second array."
      ),
      sc(
        "Deduplication",
        "A sorted feed contains repeated ids.",
        "The write pointer keeps the kept prefix compact."
      ),
      sc(
        "Partitioning",
        "Move zeroes or invalid items to one side.",
        "The write pointer defines the boundary of the valid region."
      ),
    ],
    keyPoints: [
      "Read scans, write fills",
      "O(1) extra space",
      "Preserves order when copying forward",
    ],
    tip:
      "Name what the write pointer represents. Ambiguity there causes almost every off-by-one bug.",
  },
  {
    topic: "Fast and slow pointers",
    prompt: "What problem do fast and slow pointers solve in linked structures?",
    summary:
      "Two pointers moving at different speeds detect cycles, find the middle and locate the k-th from the end in one pass.",
    analogy:
      "A runner and a walker on a circular track: if the track loops, the runner catches the walker.",
    explanation: [
      "In a cycle, the fast pointer gains one node per step on the slow pointer, so they eventually meet. The meeting point plus a reset from head finds the cycle start.",
      "The same technique finds the middle (fast moves twice as fast) and the nth-from-end node (maintain a gap of n).",
    ],
    example: ex(
      "Cycle detection and start",
      `function hasCycle(head) {
  let slow = head, fast = head;

  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}

function cycleStart(head) {
  let slow = head, fast = head;

  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) break;
  }
  if (!fast || !fast.next) return null;

  slow = head;
  while (slow !== fast) {
    slow = slow.next;
    fast = fast.next;
  }
  return slow;
}`,
      "O(n) time and O(1) space"
    ),
    scenarios: [
      sc(
        "Corrupt linked lists",
        "A list pointer accidentally points back to an earlier node.",
        "Floyd's algorithm detects the loop without extra memory."
      ),
      sc(
        "Middle element",
        "A list needs its midpoint for merge sort.",
        "Fast/slow pointers find it in one pass."
      ),
      sc(
        "Rate limiting",
        "Find a repeated state in a long sequence.",
        "Cycle detection works on implicit sequences such as hashes."
      ),
    ],
    keyPoints: [
      "Fast moves two steps, slow one",
      "They meet iff a cycle exists",
      "Reset to head to find the cycle start",
    ],
    tip:
      "Draw the track. Explaining why the gap shrinks by one per step is the whole proof.",
    diagram: flow("Floyd's algorithm", [
      ["Start both at head", "Slow at the head, fast at the head."],
      ["Advance", "Slow +1, fast +2."],
      ["Meet in a cycle", "The fast pointer laps the slow one."],
      ["Reset slow to head", "Advance both one step."],
      ["Second meeting", "That node is the cycle start."],
    ]),
  },
  {
    topic: "Fixed-size sliding window",
    prompt: "How does a fixed-size sliding window work, and what does it optimise?",
    summary:
      "Maintain a window of exactly k elements by adding the new element and removing the oldest, so each slide is O(1).",
    analogy:
      "A spotlight of fixed width moves across a stage; one actor enters as another leaves.",
    explanation: [
      "Compute the first window's aggregate, then slide: add the incoming item and subtract the outgoing one. Total O(n) instead of O(nk).",
      "Works for sums, counts and other invertible aggregates. For non-invertible ones such as max, use a monotonic deque.",
    ],
    example: ex(
      "Maximum average of any k elements",
      `function maxAverage(values, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += values[i];

  let best = sum;
  for (let i = k; i < values.length; i++) {
    sum += values[i] - values[i - k];   // slide
    best = Math.max(best, sum);
  }
  return best / k;
}

maxAverage([1, 12, -5, -6, 50, 3], 4); // 12.75`,
      "O(n) time, O(1) extra space"
    ),
    scenarios: [
      sc(
        "Rolling metrics",
        "Average the last 5 minutes of requests.",
        "Keep a running sum and remove the expired sample."
      ),
      sc(
        "Trading indicators",
        "Compute a moving average over a fixed window.",
        "The update is constant time per new price."
      ),
      sc(
        "Fraud detection",
        "Count flagged events in the last k transactions.",
        "Maintain counts instead of rescanning the window."
      ),
    ],
    keyPoints: [
      "Add incoming, remove outgoing",
      "O(1) per slide for invertible aggregates",
      "Max/min needs a deque, not subtraction",
    ],
    tip:
      "Mention non-invertible aggregates. It shows you know when the pattern stops working.",
  },
  {
    topic: "Variable-size sliding window",
    prompt: "How do you grow and shrink a window to satisfy a condition?",
    summary:
      "Expand right until the condition breaks, then shrink left until it holds again, updating the answer at each valid state.",
    analogy:
      "Stretch a rubber band until it snaps, then release the left end just enough to make it fit.",
    explanation: [
      "The pattern is: add right, while invalid remove left, then record the best window. Each index enters and leaves at most once, so the total is O(n).",
      "It works when the condition is monotonic: adding elements can only push it one way. Negative numbers often break sum conditions.",
    ],
    example: ex(
      "Smallest subarray with sum at least target",
      `function minSubarrayLength(values, target) {
  let left = 0;
  let sum = 0;
  let best = Infinity;

  for (let right = 0; right < values.length; right++) {
    sum += values[right];

    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= values[left++];
    }
  }
  return best === Infinity ? 0 : best;
}

minSubarrayLength([2, 3, 1, 2, 4, 3], 7); // 2 ([4,3])`,
      "O(n) because each index is added and removed once"
    ),
    scenarios: [
      sc(
        "Network retries",
        "Find the shortest burst that exceeds an error budget.",
        "A variable window finds the minimal span in one pass."
      ),
      sc(
        "Inventory",
        "Find the shortest period that fulfils demand.",
        "Shrink while the condition holds to get the minimum."
      ),
      sc(
        "Substring search",
        "Find the smallest window containing all target characters.",
        "Counts track validity while the window moves."
      ),
    ],
    keyPoints: [
      "Expand right, shrink left",
      "Record the answer at valid states",
      "Monotonic conditions only",
    ],
    tip:
      "State the invariant: the window is always the smallest valid ending at right. That makes the loop obvious.",
    diagram: flow("Variable window loop", [
      ["Add right", "Include the incoming element."],
      ["Invalid?", "While the condition is violated, remove the left."],
      ["Record", "The current window is a candidate answer."],
      ["Advance", "Move right and repeat."],
    ]),
  },
  {
    topic: "Maximum sum subarray",
    prompt: "How do you find the maximum sum of a fixed-length subarray, and how is it different from Kadane?",
    summary:
      "For a fixed length k, slide a window and maintain its sum; for any length, use Kadane's algorithm.",
    analogy:
      "A fixed window is a train carriage of constant width. Kadane can choose any stretch of track.",
    explanation: [
      "Fixed size means one add and one subtract per step: O(n) time. The first window provides the baseline.",
      "Kadane's recurrence allows the window to grow or restart, which is required when the length is free and values can be negative.",
    ],
    example: ex(
      "Fixed k vs free length",
      `function maxFixedSum(values, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += values[i];

  let best = sum;
  for (let i = k; i < values.length; i++) {
    sum += values[i] - values[i - k];
    best = Math.max(best, sum);
  }
  return best;
}

function maxAnySum(values) {          // Kadane
  let best = values[0], current = values[0];
  for (let i = 1; i < values.length; i++) {
    current = Math.max(values[i], current + values[i]);
    best = Math.max(best, current);
  }
  return best;
}`,
      "The fixed version cannot restart mid-array"
    ),
    scenarios: [
      sc(
        "Revenue windows",
        "Best 30-day revenue total.",
        "Fixed window gives exactly 30 days; Kadane would choose a shorter streak."
      ),
      sc(
        "Sensor smoothing",
        "Average over a fixed number of samples.",
        "A fixed window keeps the metric comparable."
      ),
      sc(
        "Free-form streaks",
        "Best run of gains with no length limit.",
        "Kadane handles the variable length."
      ),
    ],
    keyPoints: [
      "Fixed k: one add and one subtract",
      "Free length: Kadane's recurrence",
      "Read the problem statement for the length constraint",
    ],
    tip:
      "Ask whether the length is given. That single question selects the algorithm before any code is written.",
  },
  {
    topic: "Minimum window substring",
    prompt: "How do you find the smallest substring containing all characters of a target?",
    summary:
      "Use a variable window with requirement counts: expand until all characters are covered, then shrink from the left while staying valid.",
    analogy:
      "Open the window until every required item is inside, then close the left edge as far as possible without losing one.",
    explanation: [
      "Track required counts and a `formed` counter for how many character requirements are satisfied. When formed equals the number of distinct required characters, the window is valid.",
      "Record the window length before shrinking. Each character is added and removed once, so the total is O(n).",
    ],
    example: ex(
      "Window with character requirements",
      `function minWindow(text, target) {
  const need = new Map();
  for (const char of target) need.set(char, (need.get(char) ?? 0) + 1);

  let left = 0, formed = 0;
  let best = [Infinity, 0, 0];
  const window = new Map();

  for (let right = 0; right < text.length; right++) {
    const char = text[right];
    window.set(char, (window.get(char) ?? 0) + 1);
    if (need.has(char) && window.get(char) === need.get(char)) formed++;

    while (formed === need.size) {
      if (right - left + 1 < best[0]) best = [right - left + 1, left, right];

      const outgoing = text[left];
      window.set(outgoing, window.get(outgoing) - 1);
      if (need.has(outgoing) && window.get(outgoing) < need.get(outgoing)) formed--;
      left++;
    }
  }
  return best[0] === Infinity ? "" : text.slice(best[1], best[2] + 1);
}

minWindow("ADOBECODEBANC", "ABC"); // "BANC"`,
      "O(n + m) time with O(k) space"
    ),
    scenarios: [
      sc(
        "Log correlation",
        "Find the smallest log span containing all required event types.",
        "Requirement counts track coverage while the window slides."
      ),
      sc(
        "Feature adoption",
        "Find the shortest session using every key feature.",
        "The same coverage logic applies to event names."
      ),
      sc(
        "Text search",
        "Find the shortest snippet containing all query terms.",
        "Sliding windows handle unordered requirements."
      ),
    ],
    keyPoints: [
      "need map + formed counter",
      "Valid when formed === need.size",
      "Shrink while valid to minimise",
    ],
    tip:
      "The `formed` counter avoids rescanning the map on every step. That optimisation is what keeps it linear.",
  },
  {
    topic: "Longest substring problems",
    prompt: "What is the general recipe for longest-substring window problems?",
    summary:
      "Expand the window, track a validity condition, shrink only while invalid, and record the maximum length.",
    analogy:
      "Keep widening the view until it shows something it should not, then trim the left edge just enough.",
    explanation: [
      "Different problems change the state: a last-seen map for distinct characters, counts for at most k replacements, a frequency cap for k distinct values.",
      "The invariant is that the window is the longest valid one ending at each right. If the condition is not monotonic, the window cannot be used.",
    ],
    example: ex(
      "At most k distinct characters",
      `function longestKDistinct(text, k) {
  const counts = new Map();
  let left = 0;
  let best = 0;

  for (let right = 0; right < text.length; right++) {
    const char = text[right];
    counts.set(char, (counts.get(char) ?? 0) + 1);

    while (counts.size > k) {
      const outgoing = text[left++];
      const next = counts.get(outgoing) - 1;
      if (next === 0) counts.delete(outgoing);
      else counts.set(outgoing, next);
    }

    best = Math.max(best, right - left + 1);
  }
  return best;
}

longestKDistinct("eceba", 2); // 3 ("ece")`,
      "O(n) time because each character enters and leaves once"
    ),
    scenarios: [
      sc(
        "Content moderation",
        "Longest run without a banned pattern.",
        "Track the condition and shrink only when it breaks."
      ),
      sc(
        "Marketing copy",
        "Longest slogan with at most k repeated letters.",
        "Frequency caps define validity."
      ),
      sc(
        "Streaming",
        "Longest good window in an unbounded feed.",
        "A window needs O(k) state, not the whole input."
      ),
    ],
    keyPoints: [
      "State encodes validity",
      "Shrink while invalid, then record",
      "Requires a monotonic condition",
    ],
    tip:
      "Name the state explicitly. Most wrong answers come from tracking the wrong thing, not from the loop.",
  },
  {
    topic: "Container with most water",
    prompt: "Why can two pointers solve the container-with-most-water problem in O(n)?",
    summary:
      "Start at both ends; the area is limited by the shorter line, so moving the taller line cannot help, only moving the shorter one can.",
    analogy:
      "A bucket's capacity is set by its shortest wall. Raising the taller wall changes nothing.",
    explanation: [
      "Area = min(height[left], height[right]) × width. Moving the taller side inward reduces width and cannot increase the minimum, so only the shorter side can improve the result.",
      "Each step eliminates one candidate, so the scan is O(n) time and O(1) space.",
    ],
    example: ex(
      "Greedy two pointers",
      `function maxArea(heights) {
  let left = 0;
  let right = heights.length - 1;
  let best = 0;

  while (left < right) {
    const area = Math.min(heights[left], heights[right]) * (right - left);
    best = Math.max(best, area);

    if (heights[left] < heights[right]) left++;
    else right--;
  }
  return best;
}

maxArea([1,8,6,2,5,4,8,3,7]); // 49`,
      "O(n) time, O(1) space"
    ),
    scenarios: [
      sc(
        "Storage planning",
        "Two walls define the capacity between them.",
        "The greedy pointer argument finds the best pair in one pass."
      ),
      sc(
        "UI layout",
        "Maximise the visible area between two constraints.",
        "The shorter constraint is the binding one."
      ),
      sc(
        "Interview warm-up",
        "A two-pointer problem with a non-obvious proof.",
        "Explain why moving the taller side is useless."
      ),
    ],
    keyPoints: [
      "Area limited by the shorter line",
      "Move the shorter side only",
      "Each step discards a candidate safely",
    ],
    tip:
      "The proof is the point. State the elimination argument before the code.",
  },
  {
    topic: "Three Sum",
    prompt: "How do you find all unique triplets that sum to zero?",
    summary:
      "Sort the array, fix one element, then use two pointers for the remaining pair while skipping duplicates.",
    analogy:
      "Choose the first guest, then find two others whose contributions balance the bill.",
    explanation: [
      "Sorting enables two pointers and duplicate skipping. Fix index i, run left/right over the suffix, and move pointers based on the sum.",
      "Sorting costs O(n²) overall for triplets: O(n log n) sort plus O(n²) scan. Deduplicate by skipping equal values at every level.",
    ],
    example: ex(
      "Sort, fix, two-pointer",
      `function threeSum(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const out = [];

  for (let i = 0; i < sorted.length - 2; i++) {
    if (i > 0 && sorted[i] === sorted[i - 1]) continue;

    let left = i + 1, right = sorted.length - 1;
    while (left < right) {
      const sum = sorted[i] + sorted[left] + sorted[right];
      if (sum === 0) {
        out.push([sorted[i], sorted[left], sorted[right]]);
        while (sorted[left] === sorted[left + 1]) left++;
        while (sorted[right] === sorted[right - 1]) right--;
        left++; right--;
      } else if (sum < 0) left++;
      else right--;
    }
  }
  return out;
}

threeSum([-1,0,1,2,-1,-4]); // [[-1,-1,2],[-1,0,1]]`,
      "O(n²) time, O(1) extra space beyond the output"
    ),
    scenarios: [
      sc(
        "Expense reconciliation",
        "Find three transactions that net to zero.",
        "Sorting plus two pointers enumerates unique triplets."
      ),
      sc(
        "Team balancing",
        "Pick three players whose ratings balance.",
        "Duplicate skipping prevents repeated reports."
      ),
      sc(
        "Interview variant",
        "Three Sum closest to a target.",
        "Track the closest sum instead of exact equality."
      ),
    ],
    keyPoints: [
      "Sort first",
      "Fix i, two-pointer the rest",
      "Skip duplicates at i, left and right",
    ],
    tip:
      "Duplicate skipping is where most solutions fail. Write the three skip rules before coding.",
  },
  {
    topic: "Four Sum",
    prompt: "How do you extend Two Sum and Three Sum to Four Sum?",
    summary:
      "Sort, fix two indices, then use two pointers for the last pair; skip duplicates at every level.",
    analogy:
      "Pick two guests first, then find a pair that balances their combined contribution.",
    explanation: [
      "The pattern generalises: k-sum reduces to (k-1)-sum until two pointers. Four Sum is O(n³).",
      "Pruning matters: break when the smallest possible sum exceeds the target, and continue when the largest cannot reach it.",
    ],
    example: ex(
      "Two fixed indices plus two pointers",
      `function fourSum(values, target) {
  const sorted = [...values].sort((a, b) => a - b);
  const out = [];

  for (let i = 0; i < sorted.length - 3; i++) {
    if (i > 0 && sorted[i] === sorted[i - 1]) continue;

    for (let j = i + 1; j < sorted.length - 2; j++) {
      if (j > i + 1 && sorted[j] === sorted[j - 1]) continue;

      let left = j + 1, right = sorted.length - 1;
      while (left < right) {
        const sum = sorted[i] + sorted[j] + sorted[left] + sorted[right];
        if (sum === target) {
          out.push([sorted[i], sorted[j], sorted[left], sorted[right]]);
          while (sorted[left] === sorted[left + 1]) left++;
          while (sorted[right] === sorted[right - 1]) right--;
          left++; right--;
        } else if (sum < target) left++;
        else right--;
      }
    }
  }
  return out;
}`,
      "O(n^3) time; sorting dominates smaller terms"
    ),
    scenarios: [
      sc(
        "Budget allocation",
        "Find four costs that exactly hit a budget.",
        "Two fixed loops plus pointers avoids a quadruple loop."
      ),
      sc(
        "Risk balancing",
        "Pick four exposures that offset.",
        "Duplicates must be skipped to avoid repeated reports."
      ),
      sc(
        "Generic k-sum",
        "The requirement changes to k values.",
        "Recurse with a sorted array and reduce to two pointers."
      ),
    ],
    keyPoints: [
      "Generalises the k-sum pattern",
      "O(n^(k-1)) for fixed k",
      "Prune impossible ranges",
    ],
    tip:
      "If asked for k-sum, describe the recursive reduction. Four Sum is just the concrete case.",
  },
];

export default lessons;
