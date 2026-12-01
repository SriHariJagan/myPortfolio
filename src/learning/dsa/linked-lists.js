import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Singly linked lists",
    prompt: "What is a singly linked list, and what operations is it good at?",
    summary:
      "A singly linked list stores nodes with a value and a next pointer; insertion and deletion at a known node are O(1), but search is O(n).",
    analogy:
      "A treasure hunt: each clue gives the location of the next clue. You cannot jump to clue five without following the chain.",
    explanation: [
      "Access is sequential, so indexing is O(n). Adding at the head is O(1); adding at the tail needs a tail pointer to stay O(1).",
      "Nodes are scattered in memory, which costs cache locality compared with arrays but avoids shifting elements on insert or delete.",
    ],
    example: ex(
      "Node shape and head insertion",
      `class Node {
  constructor(value, next = null) {
    this.value = value;
    this.next = next;
  }
}

function prepend(head, value) {
  return new Node(value, head);     // O(1)
}

let head = null;
head = prepend(head, 2);
head = prepend(head, 1);
// 1 -> 2 -> null`,
      "Head insertion is O(1); traversal remains O(n)"
    ),
    scenarios: [
      sc(
        "Undo history",
        "Each action points to the previous state.",
        "Head insertion is cheap and traversal goes backwards in time."
      ),
      sc(
        "Hash buckets",
        "Collisions are stored as a chain.",
        "Appending to a bucket is O(1) with a tail or head insertion."
      ),
      sc(
        "Streaming queues",
        "Producers append and consumers remove.",
        "A tail pointer keeps enqueue O(1); arrays need shifting."
      ),
    ],
    keyPoints: [
      "Node = value + next",
      "O(1) insert/delete at a known position",
      "O(n) search and indexing",
    ],
    tip:
      "Mention cache locality when comparing with arrays. It explains why linked lists are not a default choice.",
  },
  {
    topic: "Doubly linked lists",
    prompt: "When is a doubly linked list worth the extra pointer?",
    summary:
      "Each node has prev and next pointers, enabling O(1) removal when you hold the node and traversal in both directions.",
    analogy:
      "A two-way street: you can travel either direction and step out at the address you already hold.",
    explanation: [
      "Deleting a node without scanning requires its previous node; the prev pointer provides it. This is why LRU caches use a doubly linked list.",
      "The cost is one extra pointer per node and more bookkeeping on every edit. Always update both neighbours.",
    ],
    example: ex(
      "O(1) removal with a node reference",
      `class Node {
  constructor(value) {
    this.value = value;
    this.prev = null;
    this.next = null;
  }
}

function remove(node) {
  if (node.prev) node.prev.next = node.next;
  if (node.next) node.next.prev = node.prev;
  node.prev = node.next = null;
}

// splice a new node after the given node
function insertAfter(node, value) {
  const fresh = new Node(value);
  fresh.prev = node;
  fresh.next = node.next;
  if (node.next) node.next.prev = fresh;
  node.next = fresh;
}`,
      "Removal is O(1) because both neighbours are known"
    ),
    scenarios: [
      sc(
        "LRU caches",
        "Move an accessed entry to the front and evict the tail.",
        "Both operations need O(1) neighbour updates."
      ),
      sc(
        "Text editors",
        "Move the cursor and edit around it.",
        "Bidirectional traversal makes cursor movement cheap."
      ),
      sc(
        "Playlists",
        "Skip forward and backward.",
        "A prev pointer avoids restarting from the head."
      ),
    ],
    keyPoints: [
      "prev enables O(1) removal given the node",
      "Costs one pointer per node",
      "Update four links when splicing",
    ],
    tip:
      "If a problem removes nodes by reference, a doubly linked list is often the intended structure.",
  },
  {
    topic: "Circular linked lists",
    prompt: "What is a circular linked list, and where is it useful?",
    summary:
      "The last node points back to the head, so the list has no natural end and traversal must use a stopping condition.",
    analogy:
      "A round-robin tournament: after the last player, it is the first player's turn again.",
    explanation: [
      "Circular lists model cyclic processes such as round-robin scheduling and ring buffers. The tail's next pointer is the head.",
      "Every traversal needs a fixed starting point and a check for returning to it, or it loops forever.",
    ],
    example: ex(
      "Round-robin rotation",
      `class Node {
  constructor(value, next = null) {
    this.value = value;
    this.next = next;
  }
}

function makeCircular(values) {
  const nodes = values.map((v) => new Node(v));
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].next = nodes[(i + 1) % nodes.length];
  }
  return nodes[0];
}

function roundRobin(head, steps) {
  let current = head;
  for (let i = 0; i < steps; i++) current = current.next;
  return current.value;
}`,
      "After the tail, next is the head"
    ),
    scenarios: [
      sc(
        "Schedulers",
        "Each process gets a turn in order.",
        "A circular list gives the next runnable task in O(1)."
      ),
      sc(
        "Music repeat",
        "The queue loops after the last track.",
        "The tail points back to the first track."
      ),
      sc(
        "Ring buffers",
        "A fixed buffer wraps around.",
        "Modulo indexing achieves the same effect without nodes."
      ),
    ],
    keyPoints: [
      "Tail points back to head",
      "Traversal needs a stopping condition",
      "Natural fit for cyclic processes",
    ],
    tip:
      "Ask how to detect completion. An unbounded while loop is the classic circular-list bug.",
  },
  {
    topic: "Insertion and deletion",
    prompt: "How do you insert and delete nodes safely in a linked list?",
    summary:
      "Find the predecessor, rewire pointers in the right order, and handle head and tail as special cases.",
    analogy:
      "To add a carriage to a train, split the coupling and attach both ends of the new carriage.",
    explanation: [
      "Insertion at position i requires node i-1. Deletion requires the predecessor so it can skip the removed node.",
      "Use a dummy head to remove head special-casing. Save references before rewiring so you do not lose the rest of the list.",
    ],
    example: ex(
      "Insert and delete with a dummy head",
      `function removeValue(head, target) {
  const dummy = { next: head };
  let prev = dummy;

  while (prev.next) {
    if (prev.next.value === target) {
      prev.next = prev.next.next;
    } else {
      prev = prev.next;
    }
  }
  return dummy.next;
}

function insertAfter(node, value) {
  const fresh = { value, next: node.next };
  node.next = fresh;
  return fresh;
}`,
      "The dummy node removes the special case for the head"
    ),
    scenarios: [
      sc(
        "Deleting from a list",
        "Remove all nodes with a given value.",
        "A dummy head keeps the head case uniform."
      ),
      sc(
        "Queues",
        "Append and remove from opposite ends.",
        "Maintain head and tail pointers for O(1) both."
      ),
      sc(
        "Undo/redo",
        "Insert after the current cursor.",
        "Save the next pointer before rewiring."
      ),
    ],
    keyPoints: [
      "Find the predecessor first",
      "Rewire in an order that preserves the tail",
      "A dummy node simplifies head edits",
    ],
    tip:
      "Say 'I use a dummy head' early. It removes a whole class of edge-case bugs from the discussion.",
  },
  {
    topic: "Reversal",
    prompt: "How do you reverse a singly linked list iteratively and recursively?",
    summary:
      "Iteratively, walk forward while pointing each node back; recursively, reverse the rest and attach the current node at the end.",
    analogy:
      "Turn each arrow around one at a time, holding the next arrow before you flip the current one.",
    explanation: [
      "The iterative version keeps prev, current and next. `next` must be saved before `current.next = prev`, or the rest of the list is lost.",
      "The recursive version is O(n) stack space. Prefer iterative for long lists.",
    ],
    example: ex(
      "Iterative reversal",
      `function reverseList(head) {
  let prev = null;
  let current = head;

  while (current) {
    const next = current.next;   // save before rewiring
    current.next = prev;
    prev = current;
    current = next;
  }
  return prev;
}

// recursive
function reverseRecursive(head) {
  if (!head || !head.next) return head;
  const newHead = reverseRecursive(head.next);
  head.next.next = head;
  head.next = null;
  return newHead;
}`,
      "Iterative uses O(1) space; recursive uses O(n) stack"
    ),
    scenarios: [
      sc(
        "Undo order",
        "Display history newest first.",
        "Reverse the list once instead of inserting at the head repeatedly."
      ),
      sc(
        "Palindrome list",
        "Compare the list with its reverse.",
        "Reversing the second half enables O(1) space comparison."
      ),
      sc(
        "Long lists",
        "Recursion depth would overflow.",
        "Use the iterative version for predictable memory."
      ),
    ],
    keyPoints: [
      "Save next before rewiring",
      "Return the new head (old tail)",
      "Iterative is safer for long lists",
    ],
    tip:
      "Draw three nodes and rewire them by hand. Reversal is 90% pointer bookkeeping.",
    diagram: flow("Iterative reversal", [
      ["Save next", "Keep the rest of the list reachable."],
      ["Point back", "current.next = prev."],
      ["Advance prev", "prev becomes the current node."],
      ["Advance current", "Move to the saved next node."],
      ["Return prev", "The old tail is the new head."],
    ]),
  },
  {
    topic: "Middle element",
    prompt: "How do you find the middle of a linked list in one pass?",
    summary:
      "Move one pointer twice as fast as the other; when fast reaches the end, slow is at the middle.",
    analogy:
      "A runner and a walker start together. When the runner finishes, the walker is halfway.",
    explanation: [
      "For odd lengths slow lands on the exact middle; for even lengths it lands on the second middle with this loop shape.",
      "The same technique finds the midpoint for merge sort and splits a list into halves.",
    ],
    example: ex(
      "Fast and slow midpoint",
      `function middleNode(head) {
  let slow = head;
  let fast = head;

  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}

// 1 -> 2 -> 3 -> 4 -> 5 returns 3
// 1 -> 2 -> 3 -> 4 returns 3 (second middle)`,
      "One pass, O(1) space"
    ),
    scenarios: [
      sc(
        "Merge sort on lists",
        "Split the list into two halves.",
        "The midpoint split avoids counting the length first."
      ),
      sc(
        "Palindrome check",
        "Compare the first half with the reversed second half.",
        "Finding the middle is the first step."
      ),
      sc(
        "Pagination",
        "Jump to the centre of a stream.",
        "One pass with two pointers keeps memory constant."
      ),
    ],
    keyPoints: [
      "Fast moves two steps, slow one",
      "The loop condition handles even and odd lengths",
      "O(n) time, O(1) space",
    ],
    tip:
      "Say which middle you return for even lengths. The definition changes with the loop condition.",
  },
  {
    topic: "Cycle detection",
    prompt: "How do you detect a cycle in a linked list, and when would you use a hash set instead?",
    summary:
      "A hash set of visited nodes is simple but O(n) space; Floyd's tortoise and hare detects cycles in O(1) space.",
    analogy:
      "Marking every room you enter is reliable but needs a notebook. Two runners catching each other needs no notebook.",
    explanation: [
      "The set approach is easy to reason about and also finds the first repeated node. Floyd's is preferred when memory matters.",
      "A cycle exists if a node's next pointer is reachable again. With mutable lists, a corrupted pointer can create one accidentally.",
    ],
    example: ex(
      "Set-based detection",
      `function hasCycleSet(head) {
  const seen = new Set();

  for (let node = head; node; node = node.next) {
    if (seen.has(node)) return true;
    seen.add(node);
  }
  return false;
}

// Floyd's version uses O(1) space
function hasCycleFloyd(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
      "Set is O(n) space; Floyd is O(1)"
    ),
    scenarios: [
      sc(
        "Corrupted data",
        "A deserialised list points back into itself.",
        "Detect before traversing to avoid an infinite loop."
      ),
      sc(
        "Interview follow-up",
        "Find where the cycle begins.",
        "Floyd's second phase locates the entry node."
      ),
      sc(
        "Memory limits",
        "The list is too large to store visited nodes.",
        "Use constant-space detection."
      ),
    ],
    keyPoints: [
      "Set is simple but O(n) space",
      "Floyd is O(1) space",
      "Both need the next pointer to be valid",
    ],
    tip:
      "Offer both and explain the trade-off. That is stronger than reciting only Floyd's.",
  },
  {
    topic: "Floyd's algorithm",
    prompt: "How does Floyd's algorithm find the start of a cycle, not just detect one?",
    summary:
      "After the pointers meet, reset one to the head and advance both one step; they meet at the cycle entrance.",
    analogy:
      "Two runners meet somewhere on a loop. The distance from the start to the loop equals the distance from the meeting point to the loop entrance.",
    explanation: [
      "Let the distance to the cycle be a, the cycle length be c, and the meeting be b steps into the cycle. The fast pointer travelled twice as far, which yields a = c - b (mod c).",
      "Resetting one pointer to the head and moving both one step at a time closes that distance exactly at the entrance.",
    ],
    example: ex(
      "Two-phase Floyd",
      `function findCycleStart(head) {
  let slow = head, fast = head;

  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) break;
  }
  if (!fast || !fast.next) return null;   // no cycle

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
        "Corrupt list repair",
        "A cycle must be cut at its entry.",
        "Finding the entrance lets you null the previous node's next pointer."
      ),
      sc(
        "Sequence loops",
        "A deterministic function enters a loop.",
        "Floyd works on implicit sequences such as random-number generators."
      ),
      sc(
        "Duplicate detection",
        "An array value points to the next index.",
        "Treat indices as next pointers and use Floyd to find duplicates in O(1) space."
      ),
    ],
    keyPoints: [
      "Phase 1 detects the meeting point",
      "Phase 2 finds the entrance",
      "Works on implicit sequences too",
    ],
    tip:
      "Explain the phase-2 proof briefly. It is the part most candidates memorise without understanding.",
  },
  {
    topic: "Merge two sorted lists",
    prompt: "How do you merge two sorted linked lists?",
    summary:
      "Walk both lists with a dummy head and attach the smaller node each step, then append the remainder.",
    analogy:
      "Merge two sorted queues of cards by repeatedly taking the smaller top card.",
    explanation: [
      "A dummy node removes the head special case. The tail pointer grows the merged list in O(1) per node.",
      "Total time is O(n + m), space O(1) beyond the output. This is the merge step of merge sort on lists.",
    ],
    example: ex(
      "Dummy-head merge",
      `function mergeTwo(a, b) {
  const dummy = { value: 0, next: null };
  let tail = dummy;

  while (a && b) {
    if (a.value <= b.value) {
      tail.next = a;
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next;
  }

  tail.next = a ?? b;
  return dummy.next;
}`,
      "O(n + m) time, O(1) extra space"
    ),
    scenarios: [
      sc(
        "Merge sort on lists",
        "Combine two sorted halves.",
        "The merge keeps stable order when using <=."
      ),
      sc(
        "Merging feeds",
        "Two ordered event streams become one.",
        "A linked merge avoids shifting an array."
      ),
      sc(
        "Database merge join",
        "Join two sorted inputs by key.",
        "The same two-pointer walk applies to rows."
      ),
    ],
    keyPoints: [
      "Use a dummy head",
      "Attach the smaller node, then advance",
      "Append the non-empty remainder once",
    ],
    tip:
      "Use <= for stability. The comparator detail is often the difference between two valid-looking answers.",
  },
  {
    topic: "Intersection of lists",
    prompt: "How do you find the first common node of two singly linked lists?",
    summary:
      "Compare lengths and align the starts, or switch heads after reaching the end so both pointers travel the same total distance.",
    analogy:
      "Two walkers on paths that merge. If one starts further back, they meet exactly at the fork.",
    explanation: [
      "Length alignment is intuitive: advance the longer list by the difference, then move both until equal.",
      "The switching trick needs no length calculation: when a pointer hits null, move it to the other head. Both traverse a + b + c nodes.",
    ],
    example: ex(
      "Switch heads at the end",
      `function getIntersection(a, b) {
  if (!a || !b) return null;

  let p = a, q = b;
  while (p !== q) {
    p = p ? p.next : b;
    q = q ? q.next : a;
  }
  return p;   // node or null
}`,
      "O(n + m) time, O(1) space"
    ),
    scenarios: [
      sc(
        "Shared history",
        "Two version histories share a common ancestor.",
        "Find the first shared commit node."
      ),
      sc(
        "Memory sharing",
        "Two structures reference the same tail.",
        "Identity comparison finds the merge point."
      ),
      sc(
        "Data pipelines",
        "Two streams converge on a shared event.",
        "Aligning traversal avoids storing visited nodes."
      ),
    ],
    keyPoints: [
      "Equalise total path length",
      "Switching heads handles unequal lengths",
      "Compare node identity, not value",
    ],
    tip:
      "Say 'compare nodes, not values'. Duplicated values make value comparison wrong.",
  },
  {
    topic: "Remove Nth node",
    prompt: "How do you remove the Nth node from the end in one pass?",
    summary:
      "Advance a fast pointer n steps, then move fast and slow together until fast ends; slow is just before the target.",
    analogy:
      "Keep a gap of n between two runners. When the front runner finishes, the back one is n places from the end.",
    explanation: [
      "The gap stays constant. Slow ends at the predecessor of the node to remove, which makes deletion a single pointer update.",
      "Use a dummy head so removing the first node has no special case.",
    ],
    example: ex(
      "Two pointers with a fixed gap",
      `function removeNthFromEnd(head, n) {
  const dummy = { next: head };
  let fast = dummy;
  let slow = dummy;

  for (let i = 0; i <= n; i++) fast = fast.next;

  while (fast) {
    fast = fast.next;
    slow = slow.next;
  }

  slow.next = slow.next.next;
  return dummy.next;
}`,
      "One pass, O(1) extra space"
    ),
    scenarios: [
      sc(
        "Undo depth",
        "Drop everything older than the last n actions.",
        "A gap pointer finds the cut point in one pass."
      ),
      sc(
        "Pagination",
        "Remove the nth item from the current page.",
        "No length calculation is required."
      ),
      sc(
        "Log rotation",
        "Keep only the newest n entries.",
        "The dummy head handles removing the first entry."
      ),
    ],
    keyPoints: [
      "Maintain a gap of n",
      "Slow ends at the predecessor",
      "Dummy head removes the head edge case",
    ],
    tip:
      "Walk through n = length. The dummy head is what makes that case work.",
  },
  {
    topic: "Reverse in groups",
    prompt: "How do you reverse a linked list in groups of k?",
    summary:
      "Reverse each block of k nodes, then connect the previous block's tail to the new head until fewer than k remain.",
    analogy:
      "Flip each row of seats in a theatre, then reconnect the rows in the same order.",
    explanation: [
      "Check whether k nodes remain before reversing; otherwise leave the tail unchanged. Track the previous group's tail to link blocks.",
      "Recursion is concise but uses O(n/k) stack. The iterative version with a dummy head is safer for long lists.",
    ],
    example: ex(
      "Iterative block reversal",
      `function reverseKGroup(head, k) {
  const dummy = { next: head };
  let groupPrev = dummy;

  while (true) {
    let kth = groupPrev;
    for (let i = 0; i < k && kth; i++) kth = kth.next;
    if (!kth) break;

    const groupNext = kth.next;
    let prev = groupNext;
    let current = groupPrev.next;

    while (current !== groupNext) {
      const next = current.next;
      current.next = prev;
      prev = current;
      current = next;
    }

    const newTail = groupPrev.next;
    groupPrev.next = prev;   // new head
    groupPrev = newTail;      // tail of this group
  }
  return dummy.next;
}`,
      "O(n) time, O(1) extra space"
    ),
    scenarios: [
      sc(
        "Batch processing",
        "Reverse each batch independently.",
        "Group boundaries must be preserved."
      ),
      sc(
        "UI carousels",
        "Flip visible groups of items.",
        "A leftover group smaller than k stays unchanged."
      ),
      sc(
        "Streaming",
        "Process k records at a time.",
        "An iterative approach avoids deep recursion."
      ),
    ],
    keyPoints: [
      "Verify k nodes before reversing",
      "Save the next group before rewiring",
      "Track the previous group's tail",
    ],
    tip:
      "Handle the leftover group explicitly. Most bugs come from reversing a partial block.",
  },
  {
    topic: "LRU cache implementation",
    prompt: "How do you implement an LRU cache with O(1) get and put?",
    summary:
      "Combine a hash map for lookup with a doubly linked list for recency: move hits to the front and evict the tail.",
    analogy:
      "A desk with a fixed number of papers. The one you just used goes on top; the one at the bottom gets filed away.",
    explanation: [
      "The map stores key → node for O(1) access. The list orders nodes by recency; the head is most recent and the tail is evicted.",
      "On get, move the node to the front. On put, insert at the front and evict the tail when over capacity.",
    ],
    example: ex(
      "Map plus doubly linked list",
      `class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();
  }

  get(key) {
    if (!this.map.has(key)) return -1;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value);   // reinsert = most recent
    return value;
  }

  put(key, value) {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) {
      this.map.delete(this.map.keys().next().value);
    }
  }
}`,
      "JS Map preserves insertion order, so reinserting moves a key to the end"
    ),
    scenarios: [
      sc(
        "CDN caches",
        "Evict the least recently used object when full.",
        "O(1) recency updates keep p99 latency stable."
      ),
      sc(
        "Database buffers",
        "Keep hot pages in memory.",
        "The same structure bounds memory while keeping recent pages."
      ),
      sc(
        "API response cache",
        "Reuse recent responses.",
        "Track recency on read, not only on write."
      ),
    ],
    keyPoints: [
      "Map for O(1) lookup, list for recency",
      "Move hits to the front",
      "Evict the tail when over capacity",
    ],
    tip:
      "The JavaScript Map shortcut is valid, but be ready to describe the doubly linked list version. Interviewers often forbid the shortcut.",
    diagram: flow("LRU operations", [
      ["get(key)", "Look up the node in the map."],
      ["Hit", "Move the node to the front."],
      ["Miss", "Return the default value."],
      ["put(key)", "Insert or update at the front."],
      ["Over capacity", "Remove the tail and delete it from the map."],
    ]),
  },
];

export default lessons;
