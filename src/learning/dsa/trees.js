import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Binary trees",
    prompt: "What is a binary tree, and what is the difference between a full, complete and perfect tree?",
    summary:
      "A binary tree has at most two children per node; full means every node has 0 or 2 children, complete fills levels left to right, perfect fills every level.",
    analogy:
      "A family tree where each parent can have at most two children; 'complete' means the family photo is filled left to right.",
    explanation: [
      "Nodes hold a value plus left and right references. A tree with n nodes and height h can range from balanced (h ≈ log n) to a chain (h = n).",
      "Shape determines performance: balanced search trees keep operations logarithmic; a degenerate chain behaves like a linked list.",
    ],
    example: ex(
      "Node shape and a simple tree",
      `class TreeNode {
  constructor(value, left = null, right = null) {
    this.value = value;
    this.left = left;
    this.right = right;
  }
}

const root = new TreeNode(8);
root.left = new TreeNode(3);
root.right = new TreeNode(10);
root.left.left = new TreeNode(1);
root.left.right = new TreeNode(6);`,
      "A balanced-ish tree with 5 nodes and height 3"
    ),
    scenarios: [
      sc(
        "File systems",
        "Directories contain files and subdirectories.",
        "A general tree models the hierarchy; binary search trees add ordering."
      ),
      sc(
        "Expression trees",
        "Operators are internal nodes, operands are leaves.",
        "Evaluation is a postorder traversal."
      ),
      sc(
        "Decision trees",
        "Each node branches on a condition.",
        "Depth equals the number of decisions."
      ),
    ],
    keyPoints: [
      "At most two children per node",
      "Shape determines height and complexity",
      "Balanced vs degenerate is the key distinction",
    ],
    tip:
      "Define height and depth precisely early. Many tree answers become confusing because the terms are mixed.",
  },
  {
    topic: "Binary search trees",
    prompt: "What is the BST ordering property, and what complexity does it guarantee?",
    summary:
      "In a BST, every value in the left subtree is smaller and every value in the right subtree is larger; search, insert and delete are O(h).",
    analogy:
      "A phone book: names before the current page are to the left, after it to the right.",
    explanation: [
      "The property applies to entire subtrees, not just immediate children. That is what makes inorder traversal sorted and search directional.",
      "Height h is log n when balanced and n when degenerate. Self-balancing trees keep h = O(log n).",
    ],
    example: ex(
      "Search by comparison",
      `function search(root, target) {
  let node = root;

  while (node) {
    if (target === node.value) return node;
    node = target < node.value ? node.left : node.right;
  }
  return null;
}

// 8
// ├── 3      searching 6: 6 < 8 left, 6 > 3 right
// │   ├── 1
// │   └── 6
// └── 10`,
      "O(h) time; O(log n) when balanced"
    ),
    scenarios: [
      sc(
        "Ordered indexes",
        "Range queries need sorted traversal.",
        "A BST supports in-order scans and predecessor/successor lookups."
      ),
      sc(
        "Leaderboards",
        "Insert and query ranked values.",
        "Balanced BSTs keep both operations logarithmic."
      ),
      sc(
        "Input order matters",
        "Sorted input creates a chain.",
        "Randomise or balance the tree to preserve O(log n)."
      ),
    ],
    keyPoints: [
      "Left < node < right for entire subtrees",
      "Complexity is O(height)",
      "Sorted insertion degenerates the tree",
    ],
    tip:
      "Say 'entire subtree', not 'children'. It is the exact phrasing that proves you understand the property.",
  },
  {
    topic: "Tree terminology",
    prompt: "Define root, leaf, height, depth, subtree, ancestor and degree.",
    summary:
      "Root is the top node, leaves have no children, depth counts edges from the root, and height counts edges to the deepest leaf.",
    analogy:
      "A family tree: the root is the ancestor, depth is how many generations down, height is how many generations remain.",
    explanation: [
      "Depth of a node = edges from the root. Height of a node = longest path down to a leaf. Tree height equals root height.",
      "Degree is the number of children. A full binary tree has degree 0 or 2; an internal node has at least one child.",
    ],
    example: ex(
      "Measuring a tree",
      `function depth(node, target, d = 0) {
  if (!node) return -1;
  if (node === target) return d;
  return Math.max(
    depth(node.left, target, d + 1),
    depth(node.right, target, d + 1)
  );
}

function height(node) {
  if (!node) return -1;                 // edges; use 0 for node count
  return 1 + Math.max(height(node.left), height(node.right));
}`,
      "A single node has height 0 and depth 0 by the edge definition"
    ),
    scenarios: [
      sc(
        "UI menus",
        "Depth controls indentation.",
        "Each level adds one unit of depth."
      ),
      sc(
        "Recursion limits",
        "Height bounds the call-stack depth.",
        "A tall tree can overflow a recursive traversal."
      ),
      sc(
        "Index design",
        "Diagrams label levels.",
        "Consistent height/depth definitions avoid off-by-one errors."
      ),
    ],
    keyPoints: [
      "Depth from the root, height to the leaves",
      "Edges vs nodes: state the convention",
      "Height bounds recursive stack usage",
    ],
    tip:
      "State whether you count edges or nodes. Half of tree confusion disappears once that is fixed.",
  },
  {
    topic: "Preorder traversal",
    prompt: "What order does preorder traversal visit, and when is it useful?",
    summary:
      "Preorder visits node, then left, then right — useful for copying, serialising and prefix expressions.",
    analogy:
      "Read a book: chapter title first, then the left subchapter, then the right.",
    explanation: [
      "The node is processed before its children, so a preorder stream can rebuild the tree if structure delimiters are included.",
      "It also emits prefix notation for expression trees and drives depth-first search order.",
    ],
    example: ex(
      "Recursive preorder",
      `function preorder(node, out = []) {
  if (!node) return out;
  out.push(node.value);       // node
  preorder(node.left, out);   // left
  preorder(node.right, out);  // right
  return out;
}

//     4
//    / \\
//   2   6
//  / \\ / \\
// 1  3 5  7
// preorder: [4,2,1,3,6,5,7]`,
      "Node is visited before its children"
    ),
    scenarios: [
      sc(
        "Serialisation",
        "Store a tree to restore later.",
        "Preorder plus null markers preserves structure."
      ),
      sc(
        "File copying",
        "Create a directory before its contents.",
        "Parents must exist before children."
      ),
      sc(
        "Prefix expressions",
        "Operators come before operands.",
        "Evaluation reads the operator as soon as it appears."
      ),
    ],
    keyPoints: [
      "Node → left → right",
      "Used for copying and serialisation",
      "Iterative version uses a stack",
    ],
    tip:
      "Mention that preorder alone cannot rebuild a tree without structural markers or a second order.",
  },
  {
    topic: "Inorder traversal",
    prompt: "What order does inorder traversal visit, and why does it matter for BSTs?",
    summary:
      "Inorder visits left, node, right; on a BST it produces values in ascending order.",
    analogy:
      "Read a sorted list from smallest to largest; the tree is just a different layout for the same order.",
    explanation: [
      "The left subtree contains smaller values and the right larger, so visiting left → node → right yields sorted output.",
      "Inorder plus preorder (or postorder) can reconstruct a binary tree uniquely.",
    ],
    example: ex(
      "Inorder on a BST",
      `function inorder(node, out = []) {
  if (!node) return out;
  inorder(node.left, out);
  out.push(node.value);
  inorder(node.right, out);
  return out;
}

//     4
//    / \\
//   2   6
//  / \\ / \\
// 1  3 5  7
// inorder: [1,2,3,4,5,6,7]`,
      "Sorted output is the BST signature"
    ),
    scenarios: [
      sc(
        "Sorted reports",
        "Export records in key order.",
        "Inorder reads a BST without a separate sort."
      ),
      sc(
        "Validation",
        "Check ordering without extra arrays.",
        "Track the previous value while traversing."
      ),
      sc(
        "Kth smallest",
        "Find the kth element by rank.",
        "Inorder with a counter stops early."
      ),
    ],
    keyPoints: [
      "Left → node → right",
      "Produces sorted order on a BST",
      "Used for kth-smallest and validation",
    ],
    tip:
      "This is the traversal that makes BSTs useful. Connect it to sorted output immediately.",
  },
  {
    topic: "Postorder traversal",
    prompt: "What order does postorder traversal visit, and when is it required?",
    summary:
      "Postorder visits left, right, node — children before parents — which is essential for deletion, size and expression evaluation.",
    analogy:
      "Pack up a room: clear the shelves before taping the box shut.",
    explanation: [
      "Because children are processed first, postorder is natural for aggregating subtree results: height, size, sum and evaluation.",
      "To free a tree, delete children before the parent. Reverse postorder also gives a bottom-up order for DP on trees.",
    ],
    example: ex(
      "Aggregating subtree size",
      `function size(node) {
  if (!node) return 0;
  const left = size(node.left);     // children first
  const right = size(node.right);
  return 1 + left + right;          // then the node
}

function freeTree(node) {
  if (!node) return;
  freeTree(node.left);
  freeTree(node.right);
  node.left = node.right = null;    // safe to drop
}`,
      "Each subtree result is ready before the parent combines it"
    ),
    scenarios: [
      sc(
        "Memory cleanup",
        "Release nested resources.",
        "Children must be freed before the parent."
      ),
      sc(
        "Subtree metrics",
        "Compute height, size or sum.",
        "Postorder returns child results naturally."
      ),
      sc(
        "Expression trees",
        "Evaluate operands before applying the operator.",
        "The root operator runs last."
      ),
    ],
    keyPoints: [
      "Left → right → node",
      "Children before parents",
      "Foundation for DP on trees",
    ],
    tip:
      "When a tree problem returns information upward, postorder is usually the shape you want.",
  },
  {
    topic: "Level-order traversal",
    prompt: "How does level-order traversal work, and what does it reveal about a tree?",
    summary:
      "Level-order visits nodes breadth-first using a queue, exposing the tree level by level.",
    analogy:
      "Read a building floor by floor before going higher.",
    explanation: [
      "Record the queue length at the start of each level to process that level together. This enables level averages, right-side views and zigzag variants.",
      "It is also the basis for finding the minimum depth and checking completeness.",
    ],
    example: ex(
      "Level by level with a queue",
      `function levelOrder(root) {
  if (!root) return [];
  const out = [];
  const queue = [root];

  while (queue.length) {
    const level = [];
    const size = queue.length;        // snapshot the level

    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      level.push(node.value);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    out.push(level);
  }
  return out;
}

// [[4],[2,6],[1,3,5,7]]`,
      "Each iteration processes exactly one level"
    ),
    scenarios: [
      sc(
        "Org charts",
        "Display employees by reporting layer.",
        "Levels map directly to hierarchy."
      ),
      sc(
        "Shortest path in trees",
        "Find the shallowest matching node.",
        "BFS stops at the first match."
      ),
      sc(
        "Tree views",
        "Right-side view or zigzag order.",
        "Level snapshots make these variants simple."
      ),
    ],
    keyPoints: [
      "Queue-driven BFS",
      "Snapshot the queue size per level",
      "Finds minimum depth",
    ],
    tip:
      "Use a real queue, not shift on a large array, when performance matters. Say it.",
  },
  {
    topic: "Recursive traversal",
    prompt: "How do recursive traversals work, and what are their costs?",
    summary:
      "Recursion follows the tree shape, using the call stack; each node is visited once, but deep trees risk stack overflow.",
    analogy:
      "Following a trail and trusting that each branch will report back before you continue.",
    explanation: [
      "The three DFS orders differ only in where the visit happens relative to the recursive calls. That one-line position encodes the order.",
      "Time is O(n); space is O(h) for the stack. A degenerate tree gives O(n) recursion depth.",
    ],
    example: ex(
      "One template, three orders",
      `function traverse(node, order, out = []) {
  if (!node) return out;

  if (order === "pre") out.push(node.value);
  traverse(node.left, order, out);
  if (order === "in") out.push(node.value);
  traverse(node.right, order, out);
  if (order === "post") out.push(node.value);

  return out;
}`,
      "The visit position defines the traversal order"
    ),
    scenarios: [
      sc(
        "Small trees",
        "Configuration or UI trees with shallow depth.",
        "Recursion is concise and readable."
      ),
      sc(
        "Deep trees",
        "User-generated hierarchies can be thousands deep.",
        "Switch to an iterative stack or add a depth limit."
      ),
      sc(
        "Business rules",
        "Every node contributes to a parent result.",
        "Pass accumulators or return values upward."
      ),
    ],
    keyPoints: [
      "Visit position defines pre/in/post",
      "O(n) time, O(h) stack",
      "Depth is the risk",
    ],
    tip:
      "Write one traversal mentally and move the visit line. It shows the orders are one idea, not three.",
  },
  {
    topic: "Iterative traversal",
    prompt: "How do you traverse a tree without recursion?",
    summary:
      "Use an explicit stack for DFS and a queue for BFS; iterative inorder needs a pointer that walks left before popping.",
    analogy:
      "Keep your own to-do list instead of relying on the function call stack.",
    explanation: [
      "Preorder is easy: pop, visit, push right then left. Inorder needs to push all left nodes first, then pop and move right.",
      "Iterative postorder commonly uses two stacks or a visited flag; the reverse of a root-right-left preorder is a neat trick.",
    ],
    example: ex(
      "Iterative inorder",
      `function inorderIterative(root) {
  const out = [];
  const stack = [];
  let node = root;

  while (node || stack.length) {
    while (node) {
      stack.push(node);       // go as left as possible
      node = node.left;
    }
    node = stack.pop();
    out.push(node.value);     // visit
    node = node.right;        // then explore right
  }
  return out;
}`,
      "No recursion; O(h) explicit space"
    ),
    scenarios: [
      sc(
        "Deep trees",
        "Recursion overflows on pathological input.",
        "An explicit stack moves memory to the heap."
      ),
      sc(
        "Iterators",
        "Yield the next node lazily.",
        "An incremental stack traversal pauses and resumes."
      ),
      sc(
        "Language limits",
        "Recursion depth is tightly capped.",
        "Iterative traversal avoids the cap."
      ),
    ],
    keyPoints: [
      "Stack for DFS, queue for BFS",
      "Inorder needs a left-descent loop",
      "Explicit stack avoids overflow",
    ],
    tip:
      "Implement iterative inorder from memory once. It is the most commonly asked tree traversal to convert.",
  },
  {
    topic: "Tree height and depth",
    prompt: "How do you compute tree height and node depth, and which one bounds recursion?",
    summary:
      "Height is the longest path from a node down to a leaf; depth is the path from the root to a node. Height bounds recursion depth.",
    analogy:
      "Depth tells you which floor you are on; height tells you how many floors remain below.",
    explanation: [
      "Height is a postorder computation: 1 + max(left, right), with an empty tree returning -1 or 0 depending on the convention.",
      "Depth can be tracked as a parameter during traversal. Checking balance requires both: subtree height and the depth at which it is measured.",
    ],
    example: ex(
      "Height in postorder",
      `function height(node) {
  if (!node) return -1;                   // edges
  return 1 + Math.max(height(node.left), height(node.right));
}

function isBalanced(node) {
  function check(current) {
    if (!current) return 0;
    const left = check(current.left);
    if (left === -1) return -1;
    const right = check(current.right);
    if (right === -1) return -1;
    if (Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
  }
  return check(node) !== -1;
}`,
      "The -1 sentinel short-circuits an unbalanced subtree"
    ),
    scenarios: [
      sc(
        "Recursion safety",
        "A tree is built from user input.",
        "Compute height first and switch to iterative traversal if it is too tall."
      ),
      sc(
        "Rendering",
        "Layout needs a subtree's vertical size.",
        "Postorder height feeds each parent."
      ),
      sc(
        "Balance checks",
        "Maintain O(log n) guarantees.",
        "Height differences detect imbalance."
      ),
    ],
    keyPoints: [
      "Height = down to the deepest leaf",
      "Depth = distance from the root",
      "Postorder computes height naturally",
    ],
    tip:
      "Use the -1 sentinel for balance checks. It avoids a second full traversal.",
  },
  {
    topic: "Diameter of tree",
    prompt: "How do you find the diameter of a binary tree?",
    summary:
      "The diameter is the longest path between any two nodes; for each node, consider the left height + right height.",
    analogy:
      "The widest span of a tree is the path through the trunk connecting the two deepest branches.",
    explanation: [
      "A postorder pass returns subtree height while updating a global maximum with left + right heights. It is O(n), not O(n²).",
      "The path may or may not pass through the root; the global maximum handles both.",
    ],
    example: ex(
      "Height and diameter together",
      `function diameter(root) {
  let best = 0;

  function height(node) {
    if (!node) return 0;
    const left = height(node.left);
    const right = height(node.right);
    best = Math.max(best, left + right);   // path through this node
    return 1 + Math.max(left, right);
  }

  height(root);
  return best;   // in edges
}`,
      "O(n) time because each node is processed once"
    ),
    scenarios: [
      sc(
        "Network topology",
        "Longest hop count between two nodes.",
        "Diameter identifies the worst-case path."
      ),
      sc(
        "Org charts",
        "Widest collaboration span.",
        "The same recurrence applies to any tree."
      ),
      sc(
        "Rendering",
        "Estimate canvas width.",
        "Diameter bounds the visual spread."
      ),
    ],
    keyPoints: [
      "Postorder height plus a global max",
      "Path may skip the root",
      "O(n) with one traversal",
    ],
    tip:
      "Do not run height for every node. That is O(n²); the combined pass is the expected answer.",
  },
  {
    topic: "Balanced binary tree",
    prompt: "What makes a binary tree height-balanced, and how do you check it efficiently?",
    summary:
      "A height-balanced tree has left and right subtree heights differing by at most one at every node; check bottom-up in O(n).",
    analogy:
      "A mobile is balanced when no side hangs more than one level lower.",
    explanation: [
      "Checking height at every node naively is O(n²). Returning a sentinel (-1) from a postorder pass detects imbalance once and stops.",
      "Balance is a structural property, not the same as being a BST. A tree can be both, one, or neither.",
    ],
    example: ex(
      "Bottom-up balance check",
      `function isBalanced(root) {
  function check(node) {
    if (!node) return 0;

    const left = check(node.left);
    if (left === -1) return -1;

    const right = check(node.right);
    if (right === -1) return -1;

    if (Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
  }
  return check(root) !== -1;
}`,
      "O(n) time, O(h) stack"
    ),
    scenarios: [
      sc(
        "Tree indexes",
        "Rebuild when balance is lost.",
        "A quick check decides whether rebalancing is needed."
      ),
      sc(
        "Interview warm-up",
        "Distinguish balance from ordering.",
        "A BST is not automatically balanced."
      ),
      sc(
        "AVL/Red-black",
        "Understand the invariant self-balancing trees maintain.",
        "Rotations restore the height difference to at most one."
      ),
    ],
    keyPoints: [
      "Height difference ≤ 1 at every node",
      "Check bottom-up in O(n)",
      "Balance and BST ordering are independent",
    ],
    tip:
      "State the definition with 'every node'. A tree balanced only at the root is not balanced.",
  },
  {
    topic: "Lowest common ancestor",
    prompt: "How do you find the lowest common ancestor of two nodes?",
    summary:
      "In a binary tree, recurse and return the node when both sides find a target; in a BST, walk down using the ordering.",
    analogy:
      "The lowest common ancestor is the deepest junction where two family lines meet.",
    explanation: [
      "For a general tree, a postorder search returns the target or the LCA from each side. If both sides return non-null, the current node is the LCA.",
      "For a BST, if both targets are smaller go left, both larger go right, otherwise the current node is the split point.",
    ],
    example: ex(
      "BST version is a loop",
      `function lcaBST(root, a, b) {
  let node = root;

  while (node) {
    if (a < node.value && b < node.value) node = node.left;
    else if (a > node.value && b > node.value) node = node.right;
    else return node;
  }
  return null;
}

// general binary tree version
function lca(root, a, b) {
  if (!root || root === a || root === b) return root;
  const left = lca(root.left, a, b);
  const right = lca(root.right, a, b);
  return left && right ? root : left ?? right;
}`,
      "O(h) on a BST; O(n) on a general tree"
    ),
    scenarios: [
      sc(
        "UI component trees",
        "Find the nearest shared parent of two elements.",
        "The DOM is a general tree; use the recursive version."
      ),
      sc(
        "Taxonomy",
        "Find the closest shared category.",
        "Ancestor queries recurse upward."
      ),
      sc(
        "Version graphs",
        "Find the nearest shared commit.",
        "For trees, LCA identifies the branch point."
      ),
    ],
    keyPoints: [
      "BST: use ordering to walk",
      "General tree: both sides must return",
      "A node can be its own ancestor",
    ],
    tip:
      "Ask whether the tree is a BST. The solution and complexity change completely.",
  },
  {
    topic: "Path sum",
    prompt: "How do you check whether a root-to-leaf path sums to a target?",
    summary:
      "Subtract each node's value while descending; at a leaf, check whether the remainder is zero.",
    analogy:
      "A budget that must be spent exactly by the time you reach the final stop.",
    explanation: [
      "Pass the remaining target down the recursion. A leaf is the base case; a null child is not a valid path.",
      "For any downward path (not only root-to-leaf), use prefix sums with a hash map, similar to subarray sum.",
    ],
    example: ex(
      "Remaining target at leaves",
      `function hasPathSum(node, target) {
  if (!node) return false;

  const remaining = target - node.value;
  if (!node.left && !node.right) return remaining === 0;

  return hasPathSum(node.left, remaining) ||
         hasPathSum(node.right, remaining);
}

function countPaths(node, target, prefix = new Map([[0, 1]]), sum = 0) {
  if (!node) return 0;

  sum += node.value;
  let count = prefix.get(sum - target) ?? 0;

  prefix.set(sum, (prefix.get(sum) ?? 0) + 1);
  count += countPaths(node.left, target, prefix, sum);
  count += countPaths(node.right, target, prefix, sum);
  prefix.set(sum, prefix.get(sum) - 1);   // backtrack
  return count;
}`,
      "Root-to-leaf is simple recursion; any downward path needs prefix sums"
    ),
    scenarios: [
      sc(
        "Budget planning",
        "Find a chain of costs that hits a total.",
        "Path sum searches leaf combinations."
      ),
      sc(
        "Permissions",
        "Check whether a chain of grants reaches a level.",
        "Accumulate while descending."
      ),
      sc(
        "Analytics",
        "Count paths with a target revenue.",
        "Prefix sums on the path avoid O(n²) enumeration."
      ),
    ],
    keyPoints: [
      "Leaf base case, not null",
      "Subtract as you descend",
      "Any-path variant needs prefix sums and backtracking",
    ],
    tip:
      "Distinguish root-to-leaf from any downward path. The first is simple recursion; the second is a different algorithm.",
  },
  {
    topic: "Boundary traversal",
    prompt: "How do you print the boundary of a binary tree without duplicates?",
    summary:
      "Take the left boundary top-down (excluding leaves), all leaves left to right, and the right boundary bottom-up.",
    analogy:
      "Walk the edge of a building: down the left wall, along the base, up the right wall.",
    explanation: [
      "Handle the root first, then left boundary excluding leaves. Leaves are collected by any traversal. The right boundary is collected top-down then reversed.",
      "Guard against duplicate leaves and against a single-node tree.",
    ],
    example: ex(
      "Three passes",
      `function boundary(root) {
  if (!root) return [];
  const out = [root.value];

  const left = (node) => {
    while (node) {
      if (!node.left && !node.right) return;
      out.push(node.value);
      node = node.left ?? node.right;
    }
  };

  const leaves = (node) => {
    if (!node) return;
    if (!node.left && !node.right) out.push(node.value);
    leaves(node.left);
    leaves(node.right);
  };

  const right = (node) => {
    const temp = [];
    while (node) {
      if (!node.left && !node.right) break;
      temp.push(node.value);
      node = node.right ?? node.left;
    }
    out.push(...temp.reverse());
  };

  left(root.left);
  leaves(root);
  right(root.right);
  return out;
}`,
      "O(n) time; each node belongs to at most one boundary"
    ),
    scenarios: [
      sc(
        "Chart outlines",
        "Draw the outline of a tree diagram.",
        "Boundary traversal visits only visible edge nodes."
      ),
      sc(
        "Map rendering",
        "Render the perimeter of a hierarchical region.",
        "Left, leaves and right cover the outline."
      ),
      sc(
        "Testing",
        "Verify shapes with a compact signature.",
        "Boundary is a small summary of the tree."
      ),
    ],
    keyPoints: [
      "Exclude leaves from left and right boundaries",
      "Right boundary is reversed",
      "Single-node tree is a special case",
    ],
    tip:
      "The duplicate-leaf trap is the whole problem. Say explicitly that boundary walks skip leaves.",
  },
  {
    topic: "Zigzag traversal",
    prompt: "How do you traverse a tree level by level, alternating direction?",
    summary:
      "Do a level-order traversal and reverse every other level, or use a deque and push to the appropriate end.",
    analogy:
      "Read a page left to right, then the next line right to left.",
    explanation: [
      "With a queue and a direction flag, push each level into an array and reverse it when the level is right-to-left.",
      "The deque version avoids the reverse but is easy to get wrong; the flag version is clearer in interviews.",
    ],
    example: ex(
      "Direction flag per level",
      `function zigzag(root) {
  if (!root) return [];
  const out = [];
  const queue = [root];
  let leftToRight = true;

  while (queue.length) {
    const size = queue.length;
    const level = new Array(size);

    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      const index = leftToRight ? i : size - 1 - i;
      level[index] = node.value;

      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }

    out.push(level);
    leftToRight = !leftToRight;
  }
  return out;
}`,
      "Each level is placed in the correct direction without a post-reverse"
    ),
    scenarios: [
      sc(
        "Tree diagrams",
        "Alternate alignment for readability.",
        "Zigzag reduces visual monotony."
      ),
      sc(
        "Sitemaps",
        "Display levels in alternating direction.",
        "The traversal is still breadth-first."
      ),
      sc(
        "Interview follow-up",
        "Reverse level order or spiral order.",
        "The direction flag generalises."
      ),
    ],
    keyPoints: [
      "BFS with a direction flag",
      "Place values at mirrored indices",
      "Queue still processes left to right",
    ],
    tip:
      "Keep the queue direction fixed and vary only the output position. It prevents pointer confusion.",
  },
  {
    topic: "Serialize and deserialize",
    prompt: "How do you serialise a binary tree and rebuild it exactly?",
    summary:
      "Write values in preorder with explicit null markers, then rebuild recursively from the same stream.",
    analogy:
      "A recipe that notes every missing ingredient, so the dish can be reconstructed exactly.",
    explanation: [
      "Preorder records the root before children. Null markers preserve shape, making the encoding unambiguous.",
      "Using a queue or index pointer for deserialisation consumes tokens in the same order. Level-order with null markers also works.",
    ],
    example: ex(
      "Preorder with null markers",
      `function serialize(root) {
  const out = [];
  (function walk(node) {
    if (!node) { out.push("#"); return; }
    out.push(String(node.value));
    walk(node.left);
    walk(node.right);
  })(root);
  return out.join(",");
}

function deserialize(data) {
  const tokens = data.split(",");
  let i = 0;

  function build() {
    const token = tokens[i++];
    if (token === "#") return null;
    const node = { value: Number(token), left: null, right: null };
    node.left = build();
    node.right = build();
    return node;
  }
  return build();
}`,
      "Nulls make the tree shape recoverable"
    ),
    scenarios: [
      sc(
        "Caching views",
        "Store a parsed tree for fast reload.",
        "A compact encoding avoids reparsing source."
      ),
      sc(
        "Network transfer",
        "Send a decision tree to a client.",
        "Serialise once, rebuild on the other side."
      ),
      sc(
        "Debugging",
        "Snapshot a tree for a bug report.",
        "Null markers capture the exact shape."
      ),
    ],
    keyPoints: [
      "Preorder plus null markers",
      "Deserialise in the same order",
      "Without nulls, shape is ambiguous",
    ],
    tip:
      "Say why null markers are required. Preorder alone cannot distinguish left-only from right-only children.",
  },
  {
    topic: "BST insertion and deletion",
    prompt: "How do you insert into and delete from a binary search tree?",
    summary:
      "Insert by walking to a null child; delete by replacing the node with its inorder successor (or predecessor) when it has two children.",
    analogy:
      "Insert like filing a folder in order; delete a middle folder by promoting the next folder in sequence.",
    explanation: [
      "Insertion descends by comparison and attaches a new leaf, O(h). Deletion has three cases: leaf, one child, two children.",
      "The two-child case finds the minimum of the right subtree, copies its value, then deletes that node, which has at most one child.",
    ],
    example: ex(
      "Insert and delete",
      `function insert(node, value) {
  if (!node) return { value, left: null, right: null };
  if (value < node.value) node.left = insert(node.left, value);
  else if (value > node.value) node.right = insert(node.right, value);
  return node;
}

function remove(node, value) {
  if (!node) return null;

  if (value < node.value) node.left = remove(node.left, value);
  else if (value > node.value) node.right = remove(node.right, value);
  else {
    if (!node.left) return node.right;
    if (!node.right) return node.left;

    let successor = node.right;
    while (successor.left) successor = successor.left;
    node.value = successor.value;
    node.right = remove(node.right, successor.value);
  }
  return node;
}`,
      "O(h) when balanced, O(n) when degenerate"
    ),
    scenarios: [
      sc(
        "Index maintenance",
        "Add and remove keys while keeping order.",
        "BST edits keep sorted traversal available."
      ),
      sc(
        "Leaderboards",
        "Remove a player and keep ranking.",
        "Successor replacement preserves ordering."
      ),
      sc(
        "Self-balancing trees",
        "Maintain O(log n) after edits.",
        "Rebalance after insertion or deletion."
      ),
    ],
    keyPoints: [
      "Insert at a null leaf",
      "Delete has three cases",
      "Two-child deletion uses the successor",
    ],
    tip:
      "Walk through deleting a node with two children. It is the case interviewers use to test understanding.",
  },
  {
    topic: "BST validation",
    prompt: "How do you validate a binary search tree, and why does comparing only children fail?",
    summary:
      "Pass down allowed min and max bounds for each node; a local parent-child comparison misses violations deeper in the tree.",
    analogy:
      "A value must fit not only its parent but the entire range set by all ancestors.",
    explanation: [
      "The bound approach checks each node against an open interval. On the left, the max tightens; on the right, the min tightens.",
      "The inorder approach records the previous value and verifies it is strictly increasing, which is equivalent for distinct keys.",
    ],
    example: ex(
      "Bounds passed down",
      `function isValidBST(node, min = -Infinity, max = Infinity) {
  if (!node) return true;
  if (node.value <= min || node.value >= max) return false;

  return isValidBST(node.left, min, node.value) &&
         isValidBST(node.right, node.value, max);
}

// inorder alternative
function isValidInorder(root) {
  let previous = -Infinity;
  let valid = true;

  (function walk(node) {
    if (!node || !valid) return;
    walk(node.left);
    if (node.value <= previous) valid = false;
    previous = node.value;
    walk(node.right);
  })(root);

  return valid;
}`,
      "O(n) time; either bounds or inorder works"
    ),
    scenarios: [
      sc(
        "Config validation",
        "A tree is loaded from disk.",
        "Validate before trusting lookups."
      ),
      sc(
        "Interview trap",
        "A deep violation hides below an innocent parent.",
        "Ancestor bounds catch it; local comparison does not."
      ),
      sc(
        "Index repair",
        "Detect corruption after manual edits.",
        "Inorder detects out-of-order values."
      ),
    ],
    keyPoints: [
      "Use open intervals, not parent comparisons",
      "Inorder must be strictly increasing",
      "Duplicates need an explicit policy",
    ],
    tip:
      "Show the counterexample where the root is fine but a grandchild is not. It proves why bounds are necessary.",
    diagram: flow("Ancestor bounds", [
      ["Root", "Allowed range (-∞, +∞)."],
      ["Go left", "Upper bound becomes the parent's value."],
      ["Go right", "Lower bound becomes the parent's value."],
      ["Check node", "Value must stay strictly inside the range."],
      ["Recurse", "Tighten bounds at every step."],
    ]),
  },
];

export default lessons;
