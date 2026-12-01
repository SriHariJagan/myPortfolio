import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "SDLC",
    prompt: "What is the software development life cycle, and why does it matter?",
    summary:
      "The SDLC is the structured path a product follows — requirements, design, implementation, testing, deployment and maintenance — with feedback loops connecting the phases.",
    analogy:
      "Building a house: survey the plot, draw the blueprint, pour the foundation, run the plumbing, pass inspection, hand over the keys, then maintain it.",
    explanation: [
      "Each phase answers a different question: what problem, how will it work, build it, prove it works, ship it, keep it healthy. Skipping a phase does not remove the work, it just moves the cost later.",
      "Waterfall runs the phases once in order; iterative models repeat small passes and feed learning back. The cost of a defect grows the further it travels from the phase that introduced it.",
    ],
    example: ex(
      "Phases expressed as a pipeline",
      `stages:
  - requirements: "Agree the problem and acceptance criteria"
  - design: "Choose architecture, data model, interfaces"
  - build: "Implement in small reviewed changes"
  - test: "Unit, integration and end-to-end checks"
  - deploy: "Release behind a flag, observe, roll back if needed"
  - operate: "Monitor, patch, and feed incidents back to design"`,
      "Each stage has an exit condition, not just a name",
      "yaml"
    ),
    scenarios: [
      sc(
        "Feature planning",
        "A team is asked for a delivery date.",
        "Walk the phases to expose unknowns in design and testing, not only coding."
      ),
      sc(
        "Incident follow-up",
        "A production bug slips through.",
        "Trace which phase should have caught it and strengthen that gate."
      ),
      sc(
        "Interview answers",
        "You are asked how you would build a system.",
        "Name the phases and the feedback loop; that signals senior thinking."
      ),
    ],
    keyPoints: [
      "Phases are questions, not bureaucracy",
      "Late defects cost more to fix",
      "Iteration adds feedback; waterfall does not",
    ],
    tip:
      "Say 'the SDLC is a map, not a mandate'. Teams choose the path; the phases still exist.",
    diagram: flow("The SDLC loop", [
      ["Requirements", "What problem and what does done mean?"],
      ["Design", "Architecture, data and interfaces."],
      ["Build", "Small reviewed increments."],
      ["Test", "Prove behaviour at several levels."],
      ["Deploy & operate", "Ship, observe, learn, repeat."],
    ]),
  },
  {
    topic: "Agile methodology",
    prompt: "What does Agile actually mean beyond the ceremonies?",
    summary:
      "Agile is an iterative, feedback-driven way of working: deliver small increments, welcome changing requirements, collaborate closely and prefer working software over comprehensive plans.",
    analogy:
      "Steering a car rather than laying track. You make small corrections continuously instead of committing to one route years ahead.",
    explanation: [
      "The four values set the tone: individuals and interactions, working software, customer collaboration, and responding to change — while still valuing the items on the right.",
      "Agile is not 'no planning'. It is planning in short horizons so new information can change the next step cheaply. Iterations, demos and retrospectives are the feedback machinery.",
    ],
    example: ex(
      "Plan one iteration, not one year",
      `function runIteration(backlog, capacity) {
  const selected = backlog
    .filter((item) => item.ready)
    .slice(0, capacity);

  const increment = selected.map((item) => item.deliver());
  const remaining = backlog.filter((item) => !selected.includes(item));

  return { increment, remaining }; // demo, then re-plan
}

// Every loop re-orders work based on what the demo taught us.`,
      "The plan is revisited each cycle, not frozen",
      "javascript"
    ),
    scenarios: [
      sc(
        "Changing priorities",
        "A competitor ships a feature mid-quarter.",
        "Short increments let the next iteration absorb the change."
      ),
      sc(
        "Unclear requirements",
        "The user cannot describe the end state.",
        "Ship a thin slice, watch real usage, and refine."
      ),
      sc(
        "Risk reduction",
        "A risky integration threatens the timeline.",
        "Do the riskiest slice first so bad news arrives early."
      ),
    ],
    keyPoints: [
      "Small increments and fast feedback",
      "Change is expected, not punished",
      "Working software is the measure",
    ],
    tip:
      "Contrast Agile with 'waterfall with standups'. Ceremonies without short feedback are not Agile.",
    diagram: flow("The Agile loop", [
      ["Backlog", "Ordered by value and risk."],
      ["Iterate", "Build a thin, working slice."],
      ["Demo", "Show real behaviour to users."],
      ["Learn", "Adjust scope and priorities."],
      ["Repeat", "Next increment starts here."],
    ]),
  },
  {
    topic: "Scrum",
    prompt: "What are the moving parts of Scrum, and what is each one for?",
    summary:
      "Scrum is a lightweight framework of fixed-length sprints, three accountabilities (Product Owner, Scrum Master, Developers), three artefacts and four events that create inspect-and-adapt loops.",
    analogy:
      "A short relay race: a clear baton (increment), a fixed lap (sprint), defined positions (roles), and a handover review after every lap.",
    explanation: [
      "The Product Owner owns value and ordering; the Scrum Master removes impediments and protects the process; Developers own delivery. The sprint backlog is the commitment for the sprint.",
      "Planning sets a sprint goal, the daily scrum syncs, the review inspects the increment with stakeholders, and the retrospective improves the team's way of working.",
    ],
    example: ex(
      "A sprint at a glance",
      `sprint:
  length: 2 weeks
  goal: "Customers can reset a password without support"
  events:
    - planning: "Choose backlog items that serve the goal"
    - daily: "15 minutes, surface blockers only"
    - review: "Demo the working reset flow"
    - retrospective: "Pick one process change to try"
  artefacts:
    - product_backlog: "Ordered by value"
    - sprint_backlog: "The committed slice plus a plan"
    - increment: "Done, usable, potentially shippable"`,
      "Every event exists to inspect something and adapt",
      "yaml"
    ),
    scenarios: [
      sc(
        "Fixed deadlines",
        "A client wants predictable delivery.",
        "Two-week sprints give a rhythm and a forecast based on real velocity."
      ),
      sc(
        "Stalled work",
        "Tickets sit in progress for days.",
        "Daily scrum surfaces blockers while the Scrum Master can act."
      ),
      sc(
        "Scope creep",
        "New requests arrive mid-sprint.",
        "The sprint goal protects focus; new items enter the product backlog."
      ),
    ],
    keyPoints: [
      "Fixed-length sprints",
      "Three accountabilities, three artefacts, four events",
      "Each event inspects and adapts",
    ],
    tip:
      "Do not confuse Scrum with Agile. Scrum is one framework that implements Agile values.",
    diagram: flow("The Scrum cycle", [
      ["Product backlog", "Ordered list of everything wanted."],
      ["Sprint planning", "Pick a goal and a slice."],
      ["Sprint", "Build the increment; daily sync."],
      ["Review", "Inspect the working result."],
      ["Retrospective", "Improve the process, then repeat."],
    ]),
  },
  {
    topic: "Kanban",
    prompt: "How does Kanban differ from Scrum, and what does a WIP limit do?",
    summary:
      "Kanban visualises work on a board, limits work in progress, and optimises the flow of items end to end — continuous rather than time-boxed.",
    analogy:
      "A supermarket checkout: the rule is how many customers can be at a till. More lanes or fewer open lanes change the flow, not the size of the trolley.",
    explanation: [
      "Columns represent states; cards are work items. A work-in-progress limit caps how many cards may sit in a column, so bottlenecks surface instead of hiding.",
      "Kanban measures lead time and throughput, and pulls new work only when capacity frees up. It suits support, operations and teams with unpredictable arrival of work.",
    ],
    example: ex(
      "A WIP limit as a guard",
      `const columns = {
  todo: { limit: Infinity },
  doing: { limit: 2 },
  review: { limit: 2 },
  done: { limit: Infinity },
};

function canPull(column, cards) {
  const cap = columns[column].limit;
  return cards.filter((card) => card.column === column).length < cap;
}

function pull(cards, cardId) {
  const card = cards.find((c) => c.id === cardId);
  if (!canPull("doing", cards)) {
    throw new Error("WIP limit reached: finish or help, do not start");
  }
  card.column = "doing";
  return cards;
}`,
      "A full column stops new starts and forces finishing",
      "javascript"
    ),
    scenarios: [
      sc(
        "Support queues",
        "Requests arrive unpredictably.",
        "Continuous flow handles variable demand better than fixed sprints."
      ),
      sc(
        "Bottlenecks",
        "Review is always backed up.",
        "A WIP limit makes the queue visible and drives swarming."
      ),
      sc(
        "Mixed work",
        "Bugs, features and chores compete.",
        "One board with explicit classes of service keeps priorities honest."
      ),
    ],
    keyPoints: [
      "Visualise the flow of work",
      "Limit work in progress",
      "Optimise lead time, not utilisation",
    ],
    tip:
      "Say 'Kanban limits start, not finish'. That is the sentence that explains WIP limits.",
    diagram: flow("Kanban flow", [
      ["Backlog", "All requested work."],
      ["Doing", "Capped by a WIP limit."],
      ["Review", "Also capped; a queue to drain."],
      ["Done", "Released and measured."],
      ["Measure", "Lead time and throughput drive change."],
    ]),
  },
  {
    topic: "Version control",
    prompt: "Why is version control essential, and what does Git actually store?",
    summary:
      "Version control records every change with author, time and message, enabling collaboration, review, rollback and a complete history of why the code looks the way it does.",
    analogy:
      "A shared document with unlimited undo, a timestamped comment on every edit, and the ability to branch into alternate drafts.",
    explanation: [
      "Git stores snapshots as commits. Each commit points to its parent, forming a graph; branches are just movable labels on that graph.",
      "Because history is local and complete, you can work offline, compare any two points, and recover from mistakes. Remote hosting adds sharing and backup, not the core model.",
    ],
    example: ex(
      "The everyday loop",
      `git status                     # what changed
git add src/feature.js         # stage a change
git commit -m "Add retry to checkout"
git log --oneline -5           # recent history
git diff HEAD~1                # compare with the previous commit
git restore src/feature.js     # discard unstaged edits`,
      "Commit small and often; each commit should be a coherent idea",
      "bash"
    ),
    scenarios: [
      sc(
        "Bug investigation",
        "A regression appears after a release.",
        "`git bisect` finds the introducing commit from history."
      ),
      sc(
        "Collaboration",
        "Several people edit the same codebase.",
        "Branches and merges reconcile work without overwriting each other."
      ),
      sc(
        "Recovery",
        "A bad change is deployed.",
        "Revert the commit, or restore the last good tag."
      ),
    ],
    keyPoints: [
      "Every change is recorded and reversible",
      "Branches are cheap labels on commits",
      "History explains why, not just what",
    ],
    tip:
      "Describe Git as a graph of snapshots. That framing makes branching and merging obvious.",
  },
  {
    topic: "Git branching",
    prompt: "How should you choose a branching strategy, and what is the difference between merge and rebase?",
    summary:
      "Branches isolate work in progress; the strategy decides how long they live and how they rejoin main. Short-lived branches and a healthy trunk keep integration cheap.",
    analogy:
      "Lanes on a motorway: short on-ramps merge quickly. The longer a lane runs separately, the harder the merge back.",
    explanation: [
      "Trunk-based development keeps branches to hours or days and merges behind flags. Git Flow adds long-lived develop and release branches, which suits versioned releases but slows integration.",
      "Merge preserves history and creates a merge commit; rebase replays your commits onto a new base for a linear history. Never rebase shared branches — it rewrites commits others already have.",
    ],
    example: ex(
      "A short feature branch",
      `git switch -c feat/password-reset       # branch from main
# ...small commits...
git fetch origin
git rebase origin/main                   # replay on latest trunk
git push -u origin feat/password-reset   # open a pull request
# after review and green CI, squash-merge into main`,
      "Rebase locally for a clean history; merge on the shared branch",
      "bash"
    ),
    scenarios: [
      sc(
        "Continuous delivery",
        "The team deploys several times a day.",
        "Trunk-based branches plus feature flags avoid long-lived divergence."
      ),
      sc(
        "Versioned releases",
        "Customers run different major versions.",
        "Release branches let you patch old versions safely."
      ),
      sc(
        "Conflict pain",
        "Merges are large and risky.",
        "Shorten branch lifetime and integrate to main daily."
      ),
    ],
    keyPoints: [
      "Short-lived branches integrate cheaply",
      "Merge preserves history; rebase linearises it",
      "Never rewrite shared history",
    ],
    tip:
      "The strategy matters less than branch lifetime. Long branches cause the pain, not the naming convention.",
    diagram: flow("Branch to trunk", [
      ["Branch", "Cut a short-lived branch from main."],
      ["Commit", "Small, coherent, tested changes."],
      ["Rebase", "Replay onto the latest trunk."],
      ["Review", "Pull request plus CI gates."],
      ["Merge", "Squash or merge into main."],
    ]),
  },
  {
    topic: "Pull requests",
    prompt: "What is a pull request really for, and what makes a good one?",
    summary:
      "A pull request proposes merging a branch and acts as the review and automation gate: it shows the diff, runs CI, collects feedback and records the decision.",
    analogy:
      "A building permit application: the plan is attached, inspectors check it, and the approval is documented before work is merged in.",
    explanation: [
      "A good PR is small, focused on one change, and explains the why. Reviewers should not have to reconstruct intent from the diff.",
      "CI should run tests, lint and build before merge. Protect main so nothing lands without review and a green pipeline.",
    ],
    example: ex(
      "Open a review-ready PR",
      `git switch -c fix/empty-cart-total
# ...commit the fix and its test...
git push -u origin fix/empty-cart-total

gh pr create \\
  --title "Fix total for an empty cart" \\
  --body "Returning 0 instead of NaN. Adds a regression test. Closes #412."`,
      "Title states the change; body states the why and the issue",
      "bash"
    ),
    scenarios: [
      sc(
        "Knowledge sharing",
        "Only one person understands a module.",
        "Reviews spread context and reduce bus factor."
      ),
      sc(
        "Quality gate",
        "A change breaks tests.",
        "Required CI blocks the merge before it reaches main."
      ),
      sc(
        "Audit trail",
        "A decision must be traceable.",
        "The PR records the discussion and the approval."
      ),
    ],
    keyPoints: [
      "Small, single-purpose diffs",
      "Explain the why, not just the what",
      "CI and review gate the merge",
    ],
    tip:
      "A PR over roughly 400 changed lines gets worse review quality. Split it instead of asking for more effort.",
  },
  {
    topic: "Code reviews",
    prompt: "What should a code review look for, and how do you keep it healthy?",
    summary:
      "Code review checks correctness, design, readability, tests and security, while spreading knowledge. It is a conversation about the change, not a judgement of the author.",
    analogy:
      "A second pair of eyes before a pilot flies: not to grade the pilot, but to catch what one perspective misses.",
    explanation: [
      "Review the smallest thing that can be understood. Prioritise defects and design over style, which a formatter should handle automatically.",
      "Ask questions instead of issuing commands. Distinguish blocking issues from nits, and approve when the change is good enough rather than perfect.",
    ],
    example: ex(
      "Comment with intent and severity",
      `- const total = items.reduce((a, b) => a + b.price, 0);
+ const total = items.reduce((sum, item) => sum + item.price, 0);

// Review notes:
// [blocking] Empty items returns 0 via the initial value — correct.
// [question] Should price include tax? The invoice elsewhere does.
// [nit] Prefer 'sum' over 'a' for clarity; not worth another round.`,
      "Label the severity so the author knows what must change",
      "diff"
    ),
    scenarios: [
      sc(
        "Onboarding",
        "A new engineer joins the team.",
        "Review comments teach conventions faster than documentation."
      ),
      sc(
        "Security",
        "A change touches authentication.",
        "A focused review catches missing authorisation checks."
      ),
      sc(
        "Review fatigue",
        "Approvals become rubber stamps.",
        "Cap PR size and time-box reviews so attention stays real."
      ),
    ],
    keyPoints: [
      "Correctness and design before style",
      "Label blocking issues versus nits",
      "Review the change, not the person",
    ],
    tip:
      "Automate everything a machine can check. Human review should spend its attention on judgement.",
  },
  {
    topic: "Unit testing",
    prompt: "What makes a good unit test, and what should it not do?",
    summary:
      "A unit test exercises one behaviour in isolation, runs fast and deterministically, and fails for exactly one reason. Collaborators are replaced with fakes.",
    analogy:
      "Testing one light bulb in a socket instead of wiring the whole house. If it fails, you know precisely what is wrong.",
    explanation: [
      "Arrange–act–assert: set up state, call one operation, assert the observable result. Test behaviour through the public surface, not private internals.",
      "A unit is a behaviour boundary, not necessarily a single function. Avoid hitting the network, clock or filesystem; inject those so tests stay fast and repeatable.",
    ],
    example: ex(
      "One behaviour, one reason to fail",
      `import assert from "node:assert/strict";
import { test } from "node:test";

function applyDiscount(total, percent) {
  if (percent < 0 || percent > 100) throw new RangeError("percent");
  return total - (total * percent) / 100;
}

test("applies a percentage discount", () => {
  assert.equal(applyDiscount(200, 10), 180);
});

test("rejects an out-of-range percentage", () => {
  assert.throws(() => applyDiscount(200, 150), RangeError);
});`,
      "Each test names one behaviour and one expected outcome",
      "javascript"
    ),
    scenarios: [
      sc(
        "Pure logic",
        "Pricing and validation rules.",
        "Fast unit tests cover many edge cases in milliseconds."
      ),
      sc(
        "Refactoring",
        "Internals are being restructured.",
        "Behaviour-level tests stay green and prove nothing broke."
      ),
      sc(
        "Regression",
        "A bug was fixed.",
        "Add a failing test first so the bug cannot return silently."
      ),
    ],
    keyPoints: [
      "Fast, isolated and deterministic",
      "Arrange, act, assert",
      "One reason to fail per test",
    ],
    tip:
      "If a unit test needs a database, it is probably an integration test wearing the wrong label.",
  },
  {
    topic: "Integration testing",
    prompt: "What does an integration test verify that a unit test cannot?",
    summary:
      "An integration test checks that separate modules work together — code with a database, HTTP layer, queue or filesystem — where the real risk is in the seams.",
    analogy:
      "Testing that the plumbing actually connects to the taps, not just that each pipe is sound on its own.",
    explanation: [
      "Units can all pass while their contracts disagree: wrong column names, mismatched JSON shapes, missing transactions. Integration tests exercise those boundaries.",
      "Prefer real infrastructure where practical, or a faithful substitute such as a containerised database. Keep the number small and focused on wiring, not every edge case.",
    ],
    example: ex(
      "Repository against a real database",
      `import assert from "node:assert/strict";
import { test, before, after } from "node:test";

let db, repo;

before(async () => {
  db = await connect("postgres://localhost:5432/app_test");
  await db.query("create table if not exists users (id int primary key, name text)");
  repo = new UserRepository(db);
});

after(async () => {
  await db.query("drop table users");
  await db.end();
});

test("saves and reads a user", async () => {
  await repo.save({ id: 1, name: "Ada" });
  const found = await repo.findById(1);
  assert.equal(found.name, "Ada");   // proves the SQL and mapping agree
});`,
      "The test fails if the mapping or schema drifts",
      "javascript"
    ),
    scenarios: [
      sc(
        "Database access",
        "A query is rewritten.",
        "The test proves the SQL matches the schema and the mapping."
      ),
      sc(
        "API contracts",
        "A handler serialises a response.",
        "An HTTP-level test checks status, headers and body shape."
      ),
      sc(
        "Message queues",
        "A worker consumes events.",
        "Integration covers publishing, serialisation and consumption together."
      ),
    ],
    keyPoints: [
      "Tests the seams between modules",
      "Use real or faithful infrastructure",
      "Fewer and slower than unit tests",
    ],
    tip:
      "Keep integration tests honest: if they mock the very thing you are integrating, they prove nothing.",
    diagram: flow("The testing pyramid", [
      ["Unit", "Many, fast, isolated behaviours."],
      ["Integration", "Fewer, slower, real seams."],
      ["End-to-end", "Very few, critical user journeys."],
      ["Confidence", "Rises as you go down."],
      ["Speed", "Falls as you go down."],
    ]),
  },
  {
    topic: "End-to-end testing",
    prompt: "When is an end-to-end test worth its cost?",
    summary:
      "An end-to-end test drives the whole system through its real interfaces, usually the UI, like a user would — highest confidence, slowest and most fragile.",
    analogy:
      "A full dress rehearsal of a play: everything from lights to curtain call, exactly as the audience will experience it.",
    explanation: [
      "E2E covers the integration of every layer and the deployment configuration. It catches what unit and integration tests cannot see, such as routing or auth wiring.",
      "Because they are slow and flaky, keep them few and aimed at revenue-critical journeys. Run them against a production-like environment, and own flakiness aggressively.",
    ],
    example: ex(
      "One critical journey, Playwright",
      `import { test, expect } from "@playwright/test";

test("a customer can reset their password", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("link", { name: "Forgot password" }).click();
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByRole("button", { name: "Send reset link" }).click();

  await expect(page.getByText("Check your inbox")).toBeVisible();
});`,
      "The test speaks in user actions, not internal calls",
      "javascript"
    ),
    scenarios: [
      sc(
        "Checkout",
        "A purchase must work end to end.",
        "One E2E test protects the highest-value journey."
      ),
      sc(
        "Deploy verification",
        "A release changes routing or auth.",
        "A smoke E2E catches misconfiguration after deploy."
      ),
      sc(
        "Flaky suites",
        "E2E tests fail randomly.",
        "Quarantine and fix them; ignored failures destroy trust."
      ),
    ],
    keyPoints: [
      "Whole system through real interfaces",
      "Highest confidence, highest cost",
      "Reserve them for critical paths",
    ],
    tip:
      "If an E2E test is failing intermittently, treat it as a defect in the test or the system. Never normalise retries.",
  },
  {
    topic: "Test-driven development",
    prompt: "What is the red-green-refactor cycle, and what does TDD actually buy you?",
    summary:
      "TDD writes a failing test first (red), makes it pass with the simplest code (green), then refactors safely — so design is driven by behaviour and every line has a reason to exist.",
    analogy:
      "Writing the acceptance criteria before the essay. You know exactly when you are done, and you cannot drift off-topic.",
    explanation: [
      "Red proves the test can fail, which prevents tests that always pass. Green rewards the smallest step. Refactor removes duplication while the tests hold behaviour steady.",
      "The benefit is design pressure: hard-to-test code is usually tightly coupled. TDD also produces a regression suite as a by-product, not an afterthought.",
    ],
    example: ex(
      "Red, green, refactor",
      `import assert from "node:assert/strict";
import { test } from "node:test";

// RED: the function does not exist yet
test("fizzbuzz returns Fizz for multiples of 3", () => {
  assert.equal(fizzbuzz(3), "Fizz");
});

// GREEN: smallest implementation that passes
function fizzbuzz(n) {
  if (n % 3 === 0) return "Fizz";
  return String(n);
}

// REFACTOR: extend tests, then restructure with confidence
// test("returns Buzz for 5", ...) etc.`,
      "The test exists before the behaviour and drives its shape",
      "javascript"
    ),
    scenarios: [
      sc(
        "Tricky rules",
        "Pricing has many edge cases.",
        "One failing test per rule builds the behaviour step by step."
      ),
      sc(
        "Legacy code",
        "A module has no tests.",
        "Add characterisation tests before refactoring."
      ),
      sc(
        "API design",
        "The interface is unclear.",
        "Writing the test first shows how callers want to use it."
      ),
    ],
    keyPoints: [
      "Red proves the test can fail",
      "Green takes the smallest step",
      "Refactor under a green suite",
    ],
    tip:
      "Mention that TDD is a design tool, not a coverage target. The tests are the happy side effect.",
    diagram: flow("Red, green, refactor", [
      ["Red", "Write a failing test for the next behaviour."],
      ["Green", "Make it pass with the simplest code."],
      ["Refactor", "Clean up while tests stay green."],
      ["Repeat", "Next behaviour starts the loop again."],
      ["Result", "Design and regression suite emerge together."],
    ]),
  },
  {
    topic: "Debugging",
    prompt: "What is a systematic debugging process?",
    summary:
      "Debugging is a controlled experiment loop: reproduce reliably, isolate the smallest failing case, form a hypothesis, test it, fix the cause, then prevent recurrence.",
    analogy:
      "A detective works from evidence, not guesses: verify the scene, narrow suspects, test one theory at a time.",
    explanation: [
      "Reproduction is the foundation. Without a reliable trigger you cannot tell whether a fix worked. Then narrow: which input, which layer, which commit.",
      "Change one variable at a time and record what you learn. Fix the cause, not the symptom, and add a test that fails before the fix and passes after.",
    ],
    example: ex(
      "Narrow before you change",
      `function total(items) {
  // Hypothesis: an item with a missing price makes the sum NaN
  console.log(items.map((item) => item.price));

  return items.reduce((sum, item) => sum + (item.price ?? 0), 0);
}

// Debugging steps used here:
// 1. Reproduce: total([{ price: 10 }, {}])  -> NaN
// 2. Isolate: the empty item has no price
// 3. Fix the cause: default a missing price
// 4. Prevent: add a unit test for a missing price`,
      "Each step narrows the search instead of guessing",
      "javascript"
    ),
    scenarios: [
      sc(
        "Production incident",
        "Only some users see an error.",
        "Reproduce with their input or account, not a generic case."
      ),
      sc(
        "Regression",
        "A feature worked last week.",
        "Bisect the commit range to find the introducing change."
      ),
      sc(
        "Heisenbug",
        "The bug disappears under a debugger.",
        "Add structured logging and timestamps instead of stepping."
      ),
    ],
    keyPoints: [
      "Reproduce before fixing",
      "Change one variable at a time",
      "Fix the cause and add a regression test",
    ],
    tip:
      "Say 'I bisect the problem space' — by input, by layer or by commit. That is the senior habit.",
    diagram: flow("Debugging loop", [
      ["Reproduce", "Find a reliable trigger."],
      ["Isolate", "Shrink to the smallest failing case."],
      ["Hypothesise", "State one falsifiable cause."],
      ["Test", "Change one variable and observe."],
      ["Prevent", "Fix the cause, add a regression test."],
    ]),
  },
  {
    topic: "Logging",
    prompt: "What separates useful production logging from noise?",
    summary:
      "Good logging records structured, contextual events at meaningful levels, with correlation IDs and no secrets — enough to reconstruct what happened without drowning in noise.",
    analogy:
      "A flight recorder: it captures the important parameters continuously, in a format investigators can read later.",
    explanation: [
      "Use levels deliberately: debug for development, info for business events, warn for recoverable oddities, error for failures needing attention. Logs are for events, metrics for trends, traces for paths.",
      "Emit structured fields rather than concatenated sentences, include a request or trace ID, and never log passwords, tokens or personal data.",
    ],
    example: ex(
      "Structured, correlated, safe",
      `function log(level, event, fields) {
  console.log(
    JSON.stringify({ level, event, at: new Date().toISOString(), ...fields })
  );
}

log("info", "order.placed", {
  orderId: "ord_123",
  customerId: "cus_9",
  total: 4200,
  traceId: "a1b2c3",
});

// Never log: card numbers, passwords, full tokens, raw personal data`,
      "One event per line, machine-parseable, safe to ship",
      "javascript"
    ),
    scenarios: [
      sc(
        "Incident triage",
        "An error spikes at 02:00.",
        "Correlation IDs tie logs to the failing requests and traces."
      ),
      sc(
        "Business insight",
        "How many checkouts failed?",
        "A structured order.failed event is queryable, prose is not."
      ),
      sc(
        "Compliance",
        "Logs must not leak personal data.",
        "Redact at the logging boundary, not at every call site."
      ),
    ],
    keyPoints: [
      "Structured fields beat concatenated strings",
      "Levels carry meaning and cost",
      "Correlation IDs and redaction are mandatory",
    ],
    tip:
      "Say 'logs answer what happened, metrics answer how much, traces answer where the time went'.",
  },
  {
    topic: "Code quality",
    prompt: "What does code quality mean in practice, and how do you improve it?",
    summary:
      "Code quality is the ease with which code can be understood, changed and trusted: clear names, small functions, low complexity, consistency, tests and automated checks.",
    analogy:
      "A well-organised kitchen: tools where you expect them, labelled containers, and a clear counter. Cooking is faster and mistakes are rarer.",
    explanation: [
      "Readability dominates, because code is read far more than written. Guard clauses, meaningful names and small units reduce the mental load.",
      "Automate the mechanical parts: formatter, linter, type checking and tests in CI. Reserve human judgement for design and naming.",
    ],
    example: ex(
      "Flatten with guard clauses",
      `// Before: nested and hard to scan
function shippingCost(order) {
  if (order) {
    if (order.items.length > 0) {
      if (order.total > 50) return 0;
      return 5;
    }
  }
  return 0;
}

// After: one level, one idea per line
function shippingCost(order) {
  if (!order || order.items.length === 0) return 0;
  if (order.total > 50) return 0;
  return 5;
}`,
      "Same behaviour, far less nesting to hold in your head",
      "javascript"
    ),
    scenarios: [
      sc(
        "Team consistency",
        "Everyone formats differently.",
        "A shared formatter and linter end the debate automatically."
      ),
      sc(
        "Complex functions",
        "A function is 200 lines long.",
        "Extract named steps so each part can be understood alone."
      ),
      sc(
        "Technical debt",
        "Small shortcuts accumulate.",
        "Track them explicitly and pay them down each iteration."
      ),
    ],
    keyPoints: [
      "Optimise for reading, not writing",
      "Small units and early returns",
      "Automate style, review design",
    ],
    tip:
      "Measure complexity, not line count. A long but linear function is often clearer than a clever short one.",
  },
  {
    topic: "Technical documentation",
    prompt: "What documentation is worth writing, and where should it live?",
    summary:
      "Documentation should explain why and how: a README to start, architecture decision records for choices, API references for contracts, and runbooks for operations.",
    analogy:
      "A good trail map: it shows the route, the landmarks and the hazards, and it is kept beside the trail, not locked in an office.",
    explanation: [
      "Write for the reader's moment: onboarding needs setup steps, maintainers need decisions and constraints, on-call needs a runbook. Match the format to the question.",
      "Keep docs next to the code and review them with the change. Stale docs are worse than none because they mislead with authority.",
    ],
    example: ex(
      "A short architecture decision record",
      `# ADR 007: Use PostgreSQL for order storage

## Status
Accepted

## Context
Orders need transactions and relational queries across
customers, items and payments.

## Decision
Store orders in PostgreSQL. Use a repository interface so
the domain does not depend on the driver.

## Consequences
- Strong consistency for checkout.
- A new operational dependency to run and back up.
- Read-heavy reporting may need a separate read model later.`,
      "Records the decision, the alternatives and the cost",
      "markdown"
    ),
    scenarios: [
      sc(
        "Onboarding",
        "A new engineer cannot run the project.",
        "A README with setup, run and test steps removes days of friction."
      ),
      sc(
        "Architecture drift",
        "Nobody remembers why a choice was made.",
        "An ADR preserves the context and the trade-off."
      ),
      sc(
        "On-call",
        "An alert fires at night.",
        "A runbook gives the first diagnostic steps and escalation path."
      ),
    ],
    keyPoints: [
      "Match the doc to the reader's question",
      "Keep docs beside the code",
      "Record decisions, not just instructions",
    ],
    tip:
      "Write the README first. If a new teammate cannot start in ten minutes, that is the highest-value doc to fix.",
  },
];

export default lessons;
