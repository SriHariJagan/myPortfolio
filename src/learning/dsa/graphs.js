import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Graph terminology",
    prompt: "Define vertices, edges, paths, cycles and degree.",
    summary:
      "A graph is a set of vertices connected by edges; paths traverse edges, cycles return to the start, and degree counts incident edges.",
    analogy:
      "Cities are vertices, roads are edges, a route is a path, and a round trip is a cycle.",
    explanation: [
      "In a directed graph, edges have direction and degree splits into in-degree and out-degree. In an undirected graph, degree counts both ends of each edge.",
      "A tree is a connected acyclic graph with V - 1 edges. Dense graphs have O(V²) edges; sparse graphs have O(V).",
    ],
    example: ex(
      "Vertex and edge list",
      `const graph = {
  A: ["B", "C"],
  B: ["A", "D"],
  C: ["A", "D"],
  D: ["B", "C"],
};

// vertices: A, B, C, D
// edges: A-B, A-C, B-D, C-D
// degree of A = 2; this graph contains a cycle A-B-D-C-A`,
      "Degree is the length of the adjacency list in an undirected graph"
    ),
    scenarios: [
      sc(
        "Social networks",
        "Users are vertices and follows are directed edges.",
        "In-degree approximates popularity; out-degree approximates reach."
      ),
      sc(
        "Maps",
        "Intersections and roads form a weighted graph.",
        "Shortest path depends on edge weights, not hop count."
      ),
      sc(
        "Dependencies",
        "Packages depend on other packages.",
        "A directed acyclic graph models build order."
      ),
    ],
    keyPoints: [
      "Vertices + edges = graph",
      "Degree counts incident edges; directed graphs split in/out",
      "Trees are connected acyclic graphs",
    ],
    tip:
      "Clarify directed, weighted and cyclic before choosing an algorithm. Those three properties define the solution.",
  },
  {
    topic: "Directed and undirected graphs",
    prompt: "How does direction change graph algorithms and storage?",
    summary:
      "Undirected edges are two-way and stored twice; directed edges are one-way, which affects reachability, cycles and connectivity.",
    analogy:
      "An undirected road works both ways; a one-way street only works in one direction.",
    explanation: [
      "For undirected graphs, add both u→v and v→u. For directed graphs, add only u→v.",
      "Directed cycles are detected with a recursion stack or topological sorting; undirected cycles use parent pointers or DSU.",
    ],
    example: ex(
      "Adding an edge correctly",
      `function addEdge(graph, u, v, directed = false) {
  graph[u] ??= [];
  graph[v] ??= [];
  graph[u].push(v);
  if (!directed) graph[v].push(u);   // undirected stores both
}

const directed = {};
addEdge(directed, "A", "B", true);   // A -> B only

const undirected = {};
addEdge(undirected, "A", "B");       // A <-> B`,
      "Forgetting the reverse edge is a common undirected bug"
    ),
    scenarios: [
      sc(
        "Follower graphs",
        "Following is one-way.",
        "Directed edges; reverse traversal answers 'who follows me'."
      ),
      sc(
        "Friendship",
        "A mutual relationship.",
        "Undirected edges stored in both adjacency lists."
      ),
      sc(
        "Build systems",
        "A depends on B but not vice versa.",
        "Directed edges and cycle detection prevent broken builds."
      ),
    ],
    keyPoints: [
      "Undirected = two directed edges",
      "Direction changes cycle detection",
      "Clarify direction before coding",
    ],
    tip:
      "Ask 'is this relationship symmetric?'. It determines every downstream algorithm.",
  },
  {
    topic: "Weighted and unweighted graphs",
    prompt: "How do edge weights change shortest-path algorithms?",
    summary:
      "Unweighted graphs use BFS for fewest edges; weighted graphs need Dijkstra (non-negative) or Bellman-Ford (may be negative).",
    analogy:
      "A route with the fewest stops is not necessarily the fastest when some roads are slow.",
    explanation: [
      "BFS assumes every edge costs the same and explores level by level. Weights require a priority queue or repeated relaxation.",
      "Negative weights break Dijkstra's greedy assumption. Negative cycles require Bellman-Ford's detection pass.",
    ],
    example: ex(
      "Storage for weighted edges",
      `const weighted = new Map([
  ["A", [{ to: "B", weight: 4 }, { to: "C", weight: 1 }]],
  ["B", [{ to: "C", weight: 2 }]],
  ["C", []],
]);

function neighbours(graph, node) {
  return graph.get(node) ?? [];
}

// unweighted adjacency lists are just arrays of node ids`,
      "A weight of 1 on every edge reduces weighted shortest path to BFS"
    ),
    scenarios: [
      sc(
        "Navigation",
        "Roads have travel times.",
        "Dijkstra with travel times, not hop count."
      ),
      sc(
        "Currency arbitrage",
        "Exchange rates can imply negative cycles via log weights.",
        "Bellman-Ford detects profitable loops."
      ),
      sc(
        "Network hops",
        "Every link costs the same.",
        "BFS is simpler and faster than Dijkstra."
      ),
    ],
    keyPoints: [
      "Unweighted → BFS",
      "Non-negative weights → Dijkstra",
      "Negative weights → Bellman-Ford",
    ],
    tip:
      "State the weight assumption before naming an algorithm. It is the first thing an interviewer checks.",
  },
  {
    topic: "Adjacency matrix",
    prompt: "When is an adjacency matrix better than a list?",
    summary:
      "A V×V matrix stores edge presence or weight in O(1) lookup, using O(V²) space regardless of the number of edges.",
    analogy:
      "A full timetable grid: every pair of stops has a cell, even if no road exists.",
    explanation: [
      "Matrix lookup and updates are O(1), and dense graphs iterate edges efficiently. Sparse graphs waste memory and iteration time.",
      "It also enables matrix exponentiation for path counting and Floyd-Warshall's DP table.",
    ],
    example: ex(
      "Build a matrix",
      `function buildMatrix(n, edges) {
  const matrix = Array.from({ length: n }, () => new Array(n).fill(0));

  for (const [u, v, weight = 1] of edges) {
    matrix[u][v] = weight;
    matrix[v][u] = weight;   // undirected
  }
  return matrix;
}

const m = buildMatrix(3, [[0, 1], [1, 2]]);
m[0][1]; // 1
m[0][2]; // 0`,
      "Edge lookup is O(1); space is O(V²)"
    ),
    scenarios: [
      sc(
        "Dense networks",
        "Most pairs of nodes are connected.",
        "The matrix is compact relative to the number of edges."
      ),
      sc(
        "Floyd-Warshall",
        "All-pairs shortest paths.",
        "The DP naturally uses a matrix."
      ),
      sc(
        "Tiny graphs",
        "V is small and constant.",
        "Matrix simplicity outweighs sparse structures."
      ),
    ],
    keyPoints: [
      "O(1) edge lookup",
      "O(V²) space",
      "Best for dense or all-pairs problems",
    ],
    tip:
      "Say V² out loud. Comparing with E makes the dense vs sparse choice obvious.",
  },
  {
    topic: "Adjacency list",
    prompt: "Why is an adjacency list the default graph representation?",
    summary:
      "Store each vertex's neighbours in a list; space is O(V + E), and iteration touches only real edges.",
    analogy:
      "A contact list per person instead of a full company-wide matrix.",
    explanation: [
      "Most real graphs are sparse, so the list is much smaller. Traversal costs O(V + E) rather than O(V²).",
      "Lookup of a specific edge is O(degree) unless you also keep a hash set per vertex.",
    ],
    example: ex(
      "Build and traverse a list",
      `function buildGraph(edges) {
  const graph = new Map();

  const add = (u, v) => {
    if (!graph.has(u)) graph.set(u, []);
    graph.get(u).push(v);
  };

  for (const [u, v] of edges) {
    add(u, v);
    add(v, u);      // undirected
  }
  return graph;
}

const graph = buildGraph([["A","B"], ["B","C"]]);
graph.get("A"); // ["B"]`,
      "Space O(V + E); traversal O(V + E)"
    ),
    scenarios: [
      sc(
        "Social graphs",
        "Millions of users, few connections each.",
        "Sparse storage is essential at scale."
      ),
      sc(
        "Routing",
        "Iterate only real roads from an intersection.",
        "Neighbour iteration is proportional to degree."
      ),
      sc(
        "BFS/DFS",
        "Explore reachable nodes.",
        "The adjacency list is the standard input."
      ),
    ],
    keyPoints: [
      "O(V + E) space",
      "Iterate only existing edges",
      "Default for sparse graphs",
    ],
    tip:
      "Compare O(V + E) with O(V²) explicitly. It shows you think about real input sizes.",
  },
  {
    topic: "BFS",
    prompt: "How does breadth-first search work, and what does it guarantee?",
    summary:
      "BFS explores level by level using a queue, finding shortest paths in unweighted graphs in O(V + E).",
    analogy:
      "Ripples in a pond: every node at distance 1 is reached before any node at distance 2.",
    explanation: [
      "Mark nodes visited when enqueued, not when dequeued, or duplicates explode. Track distance and parent for path reconstruction.",
      "BFS handles unweighted shortest paths, connected components, bipartite checks and multi-source problems.",
    ],
    example: ex(
      "BFS distances",
      `function bfs(graph, start) {
  const distance = new Map([[start, 0]]);
  const queue = [start];
  let head = 0;

  while (head < queue.length) {
    const node = queue[head++];
    for (const next of graph.get(node) ?? []) {
      if (distance.has(next)) continue;
      distance.set(next, distance.get(node) + 1);
      queue.push(next);
    }
  }
  return distance;
}`,
      "O(V + E) time; marks on enqueue to avoid duplicates"
    ),
    scenarios: [
      sc(
        "Friend suggestions",
        "Find people within two hops.",
        "BFS levels map to degrees of separation."
      ),
      sc(
        "Navigation",
        "Fewest turns in a maze.",
        "BFS gives the minimum number of moves."
      ),
      sc(
        "Broadcasting",
        "Reach all nodes in a network.",
        "Multi-source BFS finds the nearest source for every node."
      ),
    ],
    keyPoints: [
      "Queue-driven level order",
      "Shortest path in unweighted graphs",
      "Mark visited on enqueue",
    ],
    tip:
      "Say why BFS is optimal for unweighted edges: the first time you reach a node is via the fewest edges.",
    diagram: flow("BFS layers", [
      ["Start", "Distance 0, enqueue the source."],
      ["Layer 1", "All unvisited neighbours, distance 1."],
      ["Layer 2", "Neighbours of layer 1, distance 2."],
      ["Repeat", "Each node enters the queue once."],
      ["Done", "All reachable nodes have a shortest distance."],
    ]),
  },
  {
    topic: "DFS",
    prompt: "How does depth-first search work, and what problems does it suit?",
    summary:
      "DFS follows one branch as far as possible before backtracking, using recursion or a stack, in O(V + E).",
    analogy:
      "Explore a maze by always taking the first unexplored corridor and backing up at dead ends.",
    explanation: [
      "Track a visited set to avoid cycles. DFS naturally computes entry/exit times, which power cycle detection, topological sorting and SCC algorithms.",
      "It does not guarantee shortest paths. Use BFS when distance matters.",
    ],
    example: ex(
      "Recursive DFS with timestamps",
      `function dfs(graph, start) {
  const visited = new Set();
  const order = [];

  (function visit(node) {
    if (visited.has(node)) return;
    visited.add(node);
    order.push(node);

    for (const next of graph.get(node) ?? []) {
      visit(next);
    }
  })(start);

  return order;
}`,
      "O(V + E) time and O(V) space"
    ),
    scenarios: [
      sc(
        "Maze exploration",
        "Find any path, not necessarily the shortest.",
        "DFS is simple and uses less memory on deep narrow graphs."
      ),
      sc(
        "Cycle detection",
        "Detect a back edge in a directed graph.",
        "DFS colours (white/grey/black) reveal cycles."
      ),
      sc(
        "Topological sort",
        "Order dependencies after all descendants.",
        "Postorder gives the reverse topological order."
      ),
    ],
    keyPoints: [
      "Depth-first with backtracking",
      "O(V + E), O(V) stack",
      "Entry/exit times enable advanced algorithms",
    ],
    tip:
      "Mention recursion depth. A long chain overflows the stack; use an iterative version for safety.",
  },
  {
    topic: "Connected components",
    prompt: "How do you count connected components in an undirected graph?",
    summary:
      "Run BFS or DFS from every unvisited vertex, incrementing a counter for each new traversal.",
    analogy:
      "Count islands: each unvisited landmass starts a new exploration.",
    explanation: [
      "Each traversal marks one component. Total work is O(V + E) because each vertex and edge is processed once.",
      "Union-find is an alternative when edges arrive incrementally and components must merge dynamically.",
    ],
    example: ex(
      "Component count",
      `function countComponents(n, edges) {
  const graph = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    graph[u].push(v);
    graph[v].push(u);
  }

  const visited = new Array(n).fill(false);
  let components = 0;

  for (let node = 0; node < n; node++) {
    if (visited[node]) continue;
    components++;

    const stack = [node];
    visited[node] = true;
    while (stack.length) {
      const current = stack.pop();
      for (const next of graph[current]) {
        if (!visited[next]) {
          visited[next] = true;
          stack.push(next);
        }
      }
    }
  }
  return components;
}`,
      "O(V + E) time and O(V) space"
    ),
    scenarios: [
      sc(
        "Network partitions",
        "Count isolated clusters of servers.",
        "Each component is a separate failure domain."
      ),
      sc(
        "Image segmentation",
        "Count connected regions of pixels.",
        "Flood fill is a component traversal."
      ),
      sc(
        "Friend groups",
        "Count disconnected social circles.",
        "One traversal per group suffices."
      ),
    ],
    keyPoints: [
      "One traversal per component",
      "O(V + E) total",
      "DSU for incremental edges",
    ],
    tip:
      "Mention the union-find alternative. The choice depends on whether edges arrive over time.",
  },
  {
    topic: "Cycle detection",
    prompt: "How do you detect a cycle in directed and undirected graphs?",
    summary:
      "Undirected: a visited neighbour that is not the parent. Directed: a back edge to a node on the current recursion stack.",
    analogy:
      "A cycle is a path that returns to a place you are still standing in.",
    explanation: [
      "For undirected graphs, parent tracking prevents treating the edge you came from as a cycle. DSU also detects cycles as edges connect already-connected nodes.",
      "For directed graphs, three states (unvisited, in-progress, done) distinguish a back edge from a cross edge.",
    ],
    example: ex(
      "Two different checks",
      `function hasCycleUndirected(graph) {
  const visited = new Set();

  function visit(node, parent) {
    visited.add(node);
    for (const next of graph.get(node) ?? []) {
      if (next === parent) continue;
      if (visited.has(next)) return true;
      if (visit(next, node)) return true;
    }
    return false;
  }

  for (const node of graph.keys()) {
    if (!visited.has(node) && visit(node, null)) return true;
  }
  return false;
}

function hasCycleDirected(graph) {
  const state = new Map();   // 0 unvisited, 1 visiting, 2 done

  function visit(node) {
    state.set(node, 1);
    for (const next of graph.get(node) ?? []) {
      const s = state.get(next) ?? 0;
      if (s === 1) return true;          // back edge
      if (s === 0 && visit(next)) return true;
    }
    state.set(node, 2);
    return false;
  }

  for (const node of graph.keys()) {
    if ((state.get(node) ?? 0) === 0 && visit(node)) return true;
  }
  return false;
}`,
      "Undirected uses parent tracking; directed uses a recursion stack"
    ),
    scenarios: [
      sc(
        "Build systems",
        "A dependency cycle makes the build impossible.",
        "Directed DFS or Kahn's algorithm detects it."
      ),
      sc(
        "Deadlocks",
        "Processes wait on each other in a cycle.",
        "Cycle detection in a wait-for graph identifies deadlock."
      ),
      sc(
        "Network topology",
        "Redundant links create loops.",
        "Undirected cycle checks help avoid broadcast storms."
      ),
    ],
    keyPoints: [
      "Undirected: ignore the parent edge",
      "Directed: track the recursion stack",
      "DSU detects undirected cycles incrementally",
    ],
    tip:
      "Use the term 'back edge'. It signals that you know the underlying DFS theory.",
  },
  {
    topic: "Bipartite graphs",
    prompt: "What is a bipartite graph, and how do you check for one?",
    summary:
      "A graph is bipartite if vertices can be split into two sets with edges only between sets; BFS colouring checks it in O(V + E).",
    analogy:
      "Two teams with only cross-team matches allowed.",
    explanation: [
      "Colour each node alternately while traversing. An edge between same-coloured nodes proves odd cycles exist, which makes the graph non-bipartite.",
      "Connected components must all pass. A graph with no edges is trivially bipartite.",
    ],
    example: ex(
      "Colour with BFS",
      `function isBipartite(graph) {
  const color = new Map();

  for (const start of graph.keys()) {
    if (color.has(start)) continue;

    color.set(start, 0);
    const queue = [start];
    let head = 0;

    while (head < queue.length) {
      const node = queue[head++];
      for (const next of graph.get(node) ?? []) {
        if (!color.has(next)) {
          color.set(next, 1 - color.get(node));
          queue.push(next);
        } else if (color.get(next) === color.get(node)) {
          return false;
        }
      }
    }
  }
  return true;
}`,
      "Odd cycles are the only obstruction"
    ),
    scenarios: [
      sc(
        "Task assignment",
        "Assign workers to tasks with no conflicts.",
        "Bipartite matching requires a bipartite graph."
      ),
      sc(
        "Conflict detection",
        "Two groups must not share internal edges.",
        "Colouring detects conflicts quickly."
      ),
      sc(
        "Recommendations",
        "Users and items form a bipartite network.",
        "The structure supports two-sided recommendations."
      ),
    ],
    keyPoints: [
      "Two-colouring test",
      "Odd cycles break bipartiteness",
      "Check every component",
    ],
    tip:
      "Mention the odd-cycle characterisation. It explains why colouring works.",
  },
  {
    topic: "Topological sorting",
    prompt: "What is a topological sort, and what does it require?",
    summary:
      "A topological sort orders vertices so every edge points forward; it exists only for directed acyclic graphs.",
    analogy:
      "A course plan where every prerequisite appears before the course that needs it.",
    explanation: [
      "DFS postorder reversed gives one valid order. Kahn's algorithm produces another via in-degree removal.",
      "Multiple valid orders usually exist. If the result has fewer than V nodes, a cycle prevented completion.",
    ],
    example: ex(
      "DFS postorder reversed",
      `function topologicalSort(graph) {
  const visited = new Set();
  const order = [];

  function visit(node) {
    if (visited.has(node)) return;
    visited.add(node);
    for (const next of graph.get(node) ?? []) visit(next);
    order.push(node);       // postorder
  }

  for (const node of graph.keys()) visit(node);
  return order.reverse();
}`,
      "O(V + E) time; requires a DAG"
    ),
    scenarios: [
      sc(
        "Build pipelines",
        "Compile dependencies before dependents.",
        "Topological order defines the build sequence."
      ),
      sc(
        "Course planning",
        "Prerequisites must be completed first.",
        "Cycles mean the plan is impossible."
      ),
      sc(
        "Task scheduling",
        "Respect dependencies between jobs.",
        "A topo order is a valid serial schedule."
      ),
    ],
    keyPoints: [
      "DAG only",
      "Postorder reversed or in-degree removal",
      "Cycle means no complete order",
    ],
    tip:
      "State that multiple valid answers exist. Interviewers check whether you accept that.",
  },
  {
    topic: "Kahn's algorithm",
    prompt: "How does Kahn's algorithm produce a topological order?",
    summary:
      "Repeatedly take a node with in-degree zero, remove its outgoing edges, and decrease neighbours' in-degrees.",
    analogy:
      "Start every task with no unfinished prerequisites, then unlock the next ones as you finish.",
    explanation: [
      "If the queue empties before all nodes are processed, the remaining nodes form a cycle. This makes Kahn's algorithm a cycle detector too.",
      "It is iterative, so it avoids recursion depth issues. The order depends on queue insertion order.",
    ],
    example: ex(
      "In-degree queue",
      `function kahn(graph, nodes) {
  const indegree = new Map(nodes.map((n) => [n, 0]));
  for (const node of nodes) {
    for (const next of graph.get(node) ?? []) {
      indegree.set(next, indegree.get(next) + 1);
    }
  }

  const queue = nodes.filter((n) => indegree.get(n) === 0);
  const order = [];

  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    order.push(node);

    for (const next of graph.get(node) ?? []) {
      indegree.set(next, indegree.get(next) - 1);
      if (indegree.get(next) === 0) queue.push(next);
    }
  }

  return order.length === nodes.length ? order : null;   // null = cycle
}`,
      "O(V + E) time; shorter than V means a cycle"
    ),
    scenarios: [
      sc(
        "Monorepo builds",
        "Packages depend on each other.",
        "Kahn's order gives a valid build sequence."
      ),
      sc(
        "Database migrations",
        "Migrate tables in dependency order.",
        "Cycles indicate an impossible migration."
      ),
      sc(
        "Workflow engines",
        "Unlock tasks when prerequisites finish.",
        "In-degree represents remaining dependencies."
      ),
    ],
    keyPoints: [
      "In-degree zero nodes are ready",
      "Decrement neighbours on removal",
      "Short result proves a cycle",
    ],
    tip:
      "Say how you detect the cycle: processed count less than V. It is a one-line check interviewers expect.",
  },
  {
    topic: "Shortest path in unweighted graphs",
    prompt: "Why is BFS the right shortest-path algorithm for unweighted graphs?",
    summary:
      "BFS visits nodes in non-decreasing distance, so the first time a node is reached is via a shortest path.",
    analogy:
      "Water spreading outward: the first wave to reach a point is always the shortest route.",
    explanation: [
      "Each edge costs one, so distance equals the number of levels. Track parent pointers to reconstruct the path.",
      "Dijkstra generalises this to weighted edges with a priority queue.",
    ],
    example: ex(
      "Shortest path with parents",
      `function shortestPath(graph, start, target) {
  const parent = new Map([[start, null]]);
  const distance = new Map([[start, 0]]);
  const queue = [start];
  let head = 0;

  while (head < queue.length) {
    const node = queue[head++];
    if (node === target) break;

    for (const next of graph.get(node) ?? []) {
      if (distance.has(next)) continue;
      distance.set(next, distance.get(node) + 1);
      parent.set(next, node);
      queue.push(next);
    }
  }

  if (!distance.has(target)) return null;

  const path = [];
  for (let node = target; node !== null; node = parent.get(node)) {
    path.push(node);
  }
  return path.reverse();
}`,
      "O(V + E) time"
    ),
    scenarios: [
      sc(
        "Maze solving",
        "Fewest moves to the exit.",
        "Each move costs one, so BFS is optimal."
      ),
      sc(
        "Friend distance",
        "Shortest chain of introductions.",
        "Parents reconstruct the chain."
      ),
      sc(
        "Word ladders",
        "One-letter changes per step.",
        "Each transformation is an unweighted edge."
      ),
    ],
    keyPoints: [
      "First visit is shortest",
      "Parent pointers rebuild the path",
      "Weights of 1 are required",
    ],
    tip:
      "If weights differ, say BFS no longer applies. The interviewer is testing exactly that boundary.",
  },
  {
    topic: "Dijkstra's algorithm",
    prompt: "How does Dijkstra find shortest paths, and what is its limitation?",
    summary:
      "Repeatedly settle the nearest unsettled node and relax its edges using a min heap; it requires non-negative weights.",
    analogy:
      "Grow a region outward from the start, always expanding the cheapest known frontier first.",
    explanation: [
      "Once a node is popped from the heap with the smallest distance, that distance is final because no later path can be cheaper with non-negative weights.",
      "Complexity is O((V + E) log V). Negative edges can produce a shorter path after a node is settled, so Dijkstra breaks.",
    ],
    example: ex(
      "Dijkstra with a heap",
      `function dijkstra(graph, start) {
  const dist = new Map([[start, 0]]);
  const heap = [[0, start]];   // [distance, node]

  const push = (d, node) => {
    heap.push([d, node]);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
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
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        [heap[i], heap[m]] = [heap[m], heap[i]];
        i = m;
      }
    }
    return top;
  };

  while (heap.length) {
    const [d, node] = pop();
    if (d > (dist.get(node) ?? Infinity)) continue;   // stale entry

    for (const { to, weight } of graph.get(node) ?? []) {
      const next = d + weight;
      if (next < (dist.get(to) ?? Infinity)) {
        dist.set(to, next);
        push(next, to);
      }
    }
  }
  return dist;
}`,
      "O((V + E) log V) with a binary heap"
    ),
    scenarios: [
      sc(
        "Navigation",
        "Fastest route with travel times.",
        "Non-negative weights fit Dijkstra perfectly."
      ),
      sc(
        "Network routing",
        "Lowest-latency path between nodes.",
        "Relaxation with a heap scales to large graphs."
      ),
      sc(
        "Cost optimisation",
        "Cheapest sequence of operations.",
        "Any non-negative cost model applies."
      ),
    ],
    keyPoints: [
      "Greedy settle + relax",
      "Non-negative weights only",
      "Skip stale heap entries",
    ],
    tip:
      "Mention the stale-entry check. Without it, the code is still correct but much slower.",
    diagram: flow("Dijkstra loop", [
      ["Pop nearest", "Take the smallest tentative distance."],
      ["Settle", "That distance is now final."],
      ["Relax neighbours", "Update if a cheaper path exists."],
      ["Push updates", "Add new candidates to the heap."],
      ["Repeat", "Until the heap is empty."],
    ]),
  },
  {
    topic: "Bellman-Ford",
    prompt: "How does Bellman-Ford handle negative weights, and how does it detect negative cycles?",
    summary:
      "Relax all edges V-1 times; any improvement on the Vth pass means a negative cycle is reachable.",
    analogy:
      "Keep checking every road for a cheaper route until no improvement is possible.",
    explanation: [
      "The shortest simple path has at most V-1 edges, so V-1 full passes suffice. Each pass is O(E), giving O(VE).",
      "Negative cycles have no shortest path; the algorithm reports them instead of returning an answer.",
    ],
    example: ex(
      "Relax all edges repeatedly",
      `function bellmanFord(edges, vertexCount, start) {
  const dist = new Array(vertexCount).fill(Infinity);
  dist[start] = 0;

  for (let pass = 0; pass < vertexCount - 1; pass++) {
    let changed = false;

    for (const [u, v, weight] of edges) {
      if (dist[u] === Infinity) continue;
      if (dist[u] + weight < dist[v]) {
        dist[v] = dist[u] + weight;
        changed = true;
      }
    }
    if (!changed) break;   // early exit
  }

  for (const [u, v, weight] of edges) {
    if (dist[u] !== Infinity && dist[u] + weight < dist[v]) {
      return { dist, negativeCycle: true };
    }
  }
  return { dist, negativeCycle: false };
}`,
      "O(V × E); early exit when no relaxation occurs"
    ),
    scenarios: [
      sc(
        "Currency arbitrage",
        "Negative log-weights expose profitable cycles.",
        "The Vth-pass check detects them."
      ),
      sc(
        "Distance vector routing",
        "Protocols tolerate negative metrics.",
        "Bellman-Ford is the underlying algorithm."
      ),
      sc(
        "Constraint systems",
        "Difference constraints map to negative edges.",
        "Feasibility reduces to negative-cycle detection."
      ),
    ],
    keyPoints: [
      "V-1 relaxation passes",
      "Vth-pass improvement = negative cycle",
      "O(VE), slower than Dijkstra",
    ],
    tip:
      "Say why V-1 passes suffice: the longest simple path has V-1 edges. That is the proof.",
  },
  {
    topic: "Floyd-Warshall",
    prompt: "How does Floyd-Warshall compute all-pairs shortest paths?",
    summary:
      "For each intermediate vertex k, relax every pair i→j through k, giving O(V³) time and O(V²) space.",
    analogy:
      "Ask for every pair of cities: is there a cheaper trip if I route through this city?",
    explanation: [
      "The DP state is the shortest path from i to j using intermediates from the first k vertices. Updating in place works because k is the outermost loop.",
      "It handles negative edges but not negative cycles; detect those when dist[i][i] < 0.",
    ],
    example: ex(
      "Three nested loops",
      `function floydWarshall(weight) {
  const n = weight.length;
  const dist = weight.map((row) => [...row]);

  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
        }
      }
    }
  }
  return dist;
}

// weight[i][j] = edge cost, Infinity if no edge
// negative dist[i][i] signals a negative cycle`,
      "O(V^3) time, O(V^2) space"
    ),
    scenarios: [
      sc(
        "All-pairs routing",
        "Precompute latency between every pair.",
        "One cubic pass answers every query in O(1)."
      ),
      sc(
        "Transitive closure",
        "Determine reachability between all pairs.",
        "Boolean Floyd-Warshall (Warshall) does it directly."
      ),
      sc(
        "Small dense graphs",
        "V is small enough for cubic work.",
        "The implementation is compact and reliable."
      ),
    ],
    keyPoints: [
      "Intermediate vertex loop outermost",
      "Negative edges allowed, cycles detected",
      "Best for small dense graphs",
    ],
    tip:
      "Emphasise the loop order. Swapping k inside breaks the DP invariant.",
  },
  {
    topic: "Minimum spanning tree",
    prompt: "What is a minimum spanning tree, and what does it guarantee?",
    summary:
      "An MST connects all vertices with the minimum total edge weight using exactly V-1 edges, with no cycles.",
    analogy:
      "Wire every house to the grid with the least total cable.",
    explanation: [
      "Multiple MSTs can exist when weights tie, but the total weight is unique. Any cut has a minimum-weight crossing edge that belongs to some MST.",
      "Prim's grows one tree; Kruskal's sorts edges and unions components. Both are greedy and correct by the cut property.",
    ],
    example: ex(
      "The two greedy strategies",
      `// Prim: grow from a start, always add the cheapest edge
//        that connects the tree to a new vertex.

// Kruskal: sort every edge and add it if it joins two
//          different components (checked with DSU).

const edges = [
  [0, 1, 1],
  [1, 2, 2],
  [0, 2, 3],
];
// MST uses edges of weight 1 and 2, total 3`,
      "V-1 edges, minimum total weight, no cycles"
    ),
    scenarios: [
      sc(
        "Network cabling",
        "Connect all offices with the least cable.",
        "The MST minimises total infrastructure cost."
      ),
      sc(
        "Clustering",
        "Group points by removing the largest MST edges.",
        "Single-linkage clustering uses the MST."
      ),
      sc(
        "Power grids",
        "Connect substations with minimum line length.",
        "Greedy cut property guarantees optimality."
      ),
    ],
    keyPoints: [
      "Exactly V-1 edges",
      "Minimum total weight",
      "Cut property justifies greediness",
    ],
    tip:
      "Distinguish MST from shortest path. An MST optimises total cost, not the route between two nodes.",
  },
  {
    topic: "Prim's algorithm",
    prompt: "How does Prim's algorithm build an MST?",
    summary:
      "Start from any vertex and repeatedly add the cheapest edge connecting the built tree to a new vertex, using a min heap.",
    analogy:
      "Grow a connected territory, always annexing the cheapest adjacent plot.",
    explanation: [
      "Maintain a heap of candidate edges from the tree to unvisited vertices. Complexity is O(E log V) with a binary heap, or O(V²) with a matrix.",
      "Prim is convenient for dense graphs and when the graph is already in adjacency-matrix form.",
    ],
    example: ex(
      "Grow the tree with a heap",
      `function prim(graph, start) {
  const visited = new Set();
  const heap = [[0, start, null]];   // [weight, node, parent]
  let total = 0;
  const tree = [];

  while (heap.length) {
    heap.sort((a, b) => a[0] - b[0]);   // stand-in for a real heap
    const [weight, node, parent] = heap.shift();
    if (visited.has(node)) continue;

    visited.add(node);
    total += weight;
    if (parent !== null) tree.push([parent, node, weight]);

    for (const { to, weight: w } of graph.get(node) ?? []) {
      if (!visited.has(to)) heap.push([w, to, node]);
    }
  }
  return { total, tree };
}`,
      "O(E log V) with a heap; O(V²) with a matrix"
    ),
    scenarios: [
      sc(
        "Dense graphs",
        "Almost every pair is connected.",
        "Prim with a matrix avoids sorting all edges."
      ),
      sc(
        "Growing networks",
        "Start from an existing hub.",
        "Prim naturally expands from one connected region."
      ),
      sc(
        "Grid maps",
        "Costs are local neighbour weights.",
        "Prim is easy to run from a source cell."
      ),
    ],
    keyPoints: [
      "Start anywhere; grow one tree",
      "Always add the cheapest crossing edge",
      "Skip nodes already in the tree",
    ],
    tip:
      "Compare with Kruskal: Prim grows one component, Kruskal merges many. Input shape decides.",
  },
  {
    topic: "Kruskal's algorithm",
    prompt: "How does Kruskal's algorithm build an MST, and why does it need union-find?",
    summary:
      "Sort edges by weight and add each edge that connects two different components, using DSU to detect cycles.",
    analogy:
      "Buy the cheapest cables first, skipping any that would create a loop in the network.",
    explanation: [
      "Sorting is O(E log E). DSU operations are nearly O(1) amortized, so the total is dominated by sorting.",
      "Kruskal is simpler for sparse graphs and when edges are already available as a list.",
    ],
    example: ex(
      "Sort edges and union",
      `function kruskal(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Array(n).fill(0);

  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];   // path halving
      x = parent[x];
    }
    return x;
  };

  const union = (a, b) => {
    const ra = find(a), rb = find(b);
    if (ra === rb) return false;
    if (rank[ra] < rank[rb]) parent[ra] = rb;
    else if (rank[ra] > rank[rb]) parent[rb] = ra;
    else { parent[rb] = ra; rank[ra]++; }
    return true;
  };

  const sorted = [...edges].sort((a, b) => a[2] - b[2]);
  let total = 0;
  const tree = [];

  for (const [u, v, w] of sorted) {
    if (union(u, v)) {
      total += w;
      tree.push([u, v, w]);
      if (tree.length === n - 1) break;
    }
  }
  return { total, tree };
}`,
      "O(E log E) dominated by sorting"
    ),
    scenarios: [
      sc(
        "Sparse networks",
        "Few edges connect many nodes.",
        "Kruskal scans the edge list directly."
      ),
      sc(
        "Distributed planning",
        "Edges are available as a global list.",
        "Sorting once is simple and cache-friendly."
      ),
      sc(
        "Clustering",
        "Stop before all components merge.",
        "DSU tracks the current clusters."
      ),
    ],
    keyPoints: [
      "Sort edges globally",
      "Skip edges inside one component",
      "DSU makes cycle checks near O(1)",
    ],
    tip:
      "Say DSU near-constant with path compression and union by rank. The inverse Ackermann detail is a bonus.",
  },
  {
    topic: "Disjoint Set Union",
    prompt: "How does DSU support union and find efficiently?",
    summary:
      "Each set has a representative; union merges trees, and path compression flattens them, giving near O(1) amortized operations.",
    analogy:
      "Every club has a president. To check if two people are in the same club, compare their ultimate president.",
    explanation: [
      "find walks to the root and compresses the path. union attaches the shallower tree under the deeper one by rank or size.",
      "DSU answers dynamic connectivity, detects cycles and powers Kruskal. It does not support splitting sets.",
    ],
    example: ex(
      "Path compression plus rank",
      `class DSU {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.components = n;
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

    this.components--;
    return true;
  }

  connected(a, b) { return this.find(a) === this.find(b); }
}`,
      "Near O(1) amortized per operation"
    ),
    scenarios: [
      sc(
        "Dynamic connectivity",
        "Edges arrive one at a time.",
        "DSU merges components incrementally."
      ),
      sc(
        "Kruskal",
        "Skip edges that would form a cycle.",
        "Union returns false when already connected."
      ),
      sc(
        "Account merging",
        "Records refer to the same person.",
        "Union merges identities; find resolves the canonical one."
      ),
    ],
    keyPoints: [
      "find returns the representative",
      "Path compression flattens trees",
      "Union by rank keeps depth low",
    ],
    tip:
      "Mention what DSU cannot do: split sets or answer path queries. That boundary is a common follow-up.",
  },
  {
    topic: "Strongly connected components",
    prompt: "What is a strongly connected component, and how is it found?",
    summary:
      "An SCC is a maximal set of vertices mutually reachable in a directed graph; Tarjan or Kosaraju finds all SCCs in O(V + E).",
    analogy:
      "A group of one-way streets where you can still get from any point to any other and back.",
    explanation: [
      "Tarjan uses one DFS with discovery and low-link values plus a stack. Kosaraju runs DFS on the graph and its reverse.",
      "Condensing SCCs produces a DAG, which simplifies reachability and 2-SAT problems.",
    ],
    example: ex(
      "Tarjan outline",
      `function tarjanSCC(graph, nodes) {
  let index = 0;
  const indices = new Map();
  const low = new Map();
  const stack = [];
  const onStack = new Set();
  const components = [];

  function strongConnect(node) {
    indices.set(node, index);
    low.set(node, index);
    index++;
    stack.push(node);
    onStack.add(node);

    for (const next of graph.get(node) ?? []) {
      if (!indices.has(next)) {
        strongConnect(next);
        low.set(node, Math.min(low.get(node), low.get(next)));
      } else if (onStack.has(next)) {
        low.set(node, Math.min(low.get(node), indices.get(next)));
      }
    }

    if (low.get(node) === indices.get(node)) {
      const component = [];
      let member;
      do {
        member = stack.pop();
        onStack.delete(member);
        component.push(member);
      } while (member !== node);
      components.push(component);
    }
  }

  for (const node of nodes) {
    if (!indices.has(node)) strongConnect(node);
  }
  return components;
}`,
      "O(V + E) time with one DFS"
    ),
    scenarios: [
      sc(
        "Dependency analysis",
        "Find mutually dependent modules.",
        "Each SCC is a cycle cluster."
      ),
      sc(
        "Social circles",
        "Detect groups with mutual reachability.",
        "Condensing SCCs reveals the DAG of groups."
      ),
      sc(
        "2-SAT",
        "Solve boolean constraints.",
        "SCCs of the implication graph decide satisfiability."
      ),
    ],
    keyPoints: [
      "Mutual reachability defines an SCC",
      "Tarjan is one pass; Kosaraju uses two",
      "Condensing gives a DAG",
    ],
    tip:
      "Explain low-link values in one sentence. That is the core of Tarjan and the part worth memorising.",
  },
  {
    topic: "Bridges and articulation points",
    prompt: "What are bridges and articulation points, and how do you find them in linear time?",
    summary:
      "A bridge is an edge whose removal disconnects the graph; an articulation point is a vertex whose removal does. DFS low-link values find both.",
    analogy:
      "A bridge is the only road between two towns; an articulation point is the only junction connecting them.",
    explanation: [
      "During DFS, low[v] is the smallest discovery time reachable from v's subtree using at most one back edge. An edge (u, v) is a bridge when low[v] > disc[u].",
      "A non-root vertex u is an articulation point when some child v has low[v] >= disc[u]. The root is one when it has two or more DFS children.",
    ],
    example: ex(
      "Find bridges with low-link",
      `function findBridges(graph, nodes) {
  let time = 0;
  const disc = new Map();
  const low = new Map();
  const bridges = [];

  function dfs(node, parent) {
    disc.set(node, time);
    low.set(node, time);
    time++;

    for (const next of graph.get(node) ?? []) {
      if (next === parent) continue;

      if (!disc.has(next)) {
        dfs(next, node);
        low.set(node, Math.min(low.get(node), low.get(next)));

        if (low.get(next) > disc.get(node)) {
          bridges.push([node, next]);
        }
      } else {
        low.set(node, Math.min(low.get(node), disc.get(next)));
      }
    }
  }

  for (const node of nodes) {
    if (!disc.has(node)) dfs(node, null);
  }
  return bridges;
}`,
      "O(V + E) time with one DFS"
    ),
    scenarios: [
      sc(
        "Network reliability",
        "Find single points of failure.",
        "Bridges are links whose loss partitions the network."
      ),
      sc(
        "Traffic planning",
        "Identify critical intersections.",
        "Articulation points reveal chokepoints."
      ),
      sc(
        "Power grids",
        "Detect fragile connections.",
        "Bridges and articulation points guide redundancy."
      ),
    ],
    keyPoints: [
      "low-link measures reachable back edges",
      "Bridge: low[child] > disc[parent]",
      "Root articulation needs two DFS children",
    ],
    tip:
      "The root special case is frequently missed. State it explicitly.",
  },
];

export default lessons;
