import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Variables and constants",
    prompt:
      "What is the difference between a variable and a constant in C, and when do you use each?",
    summary:
      "A variable is a named memory location whose value can change; a constant is a name bound to a value the compiler stops you from modifying.",
    analogy:
      "A variable is a whiteboard you can wipe and rewrite. A constant is a printed label — it may describe a value, but you cannot scribble over it.",
    explanation: [
      "Both declare a name with a type, so the compiler reserves storage and type-checks every use. A variable can be reassigned at runtime; a constant cannot.",
      "Prefer `const` for typed, scoped constants: the compiler checks the type, the value has a real address, and the debugger can show it. Use `#define` when you need a macro or conditional compilation, and an `enum` when the constants form a related set of integer options.",
    ],
    example: ex(
      "Mutable state vs an immutable limit",
      `#include <stdio.h>

#define MAX_RETRIES 3

int main(void) {
    const float SENSOR_GAIN = 0.5f;  // fixed by hardware
    int retries = 0;                 // changes at runtime

    while (retries < MAX_RETRIES) {
        retries++;
    }

    printf("gain=%.2f retries=%d\\n", SENSOR_GAIN, retries);
    return 0;
}`,
      "gain=0.50 retries=3"
    ),
    scenarios: [
      sc(
        "Firmware calibration",
        "A temperature sensor's gain is measured during manufacturing and must never change while the device runs.",
        "Store it as a file-scope const so any accidental write becomes a compile error."
      ),
      sc(
        "Banking limits",
        "The maximum daily transfer is used in validation, error messages and audit logs.",
        "One const value keeps every rule in sync; a copied literal drifts the moment policy changes."
      ),
      sc(
        "Feature flags",
        "A build needs logging compiled in for QA but stripped from release binaries.",
        "Use a #define and #ifdef here, because the decision has to happen before compilation."
      ),
    ],
    keyPoints: [
      "const is enforced by the compiler, #define is a text substitution",
      "const objects still obey scope and type rules",
      "Name constants in upper case only when they are global limits, not local consts",
    ],
    tip:
      "Explain the three tools — variable, const and #define — then say why #define is wrong for a typed value and why const is wrong for a macro that must vanish at build time.",
  },
  {
    topic: "Primitive data types",
    prompt:
      "How do you choose between int, unsigned, char, float and double in C?",
    summary:
      "C gives you fixed-size integer, floating-point and character types; choose by the range and precision the data actually needs.",
    analogy:
      "Data types are containers of different sizes. Pouring a litre into a cup does not fail loudly — it overflows silently.",
    explanation: [
      "Exact sizes are implementation-defined, so portable code uses `<stdint.h>` (int32_t, uint8_t) when width matters. Signed overflow is undefined behaviour; unsigned arithmetic wraps modulo 2^N.",
      "Use integer types for counts and money in the smallest unit, float/double for measurements, and char for text bytes. Never compare floats with ==; compare with an epsilon.",
    ],
    example: ex(
      "Fixed-width types for a portable record",
      `#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint8_t  sensor_id = 7;
    int32_t  temperature = -12;   // hundredths of a degree
    uint64_t balance_cents = 5000000ULL;

    printf("id=%u temp=%.2f cents=%llu\\n",
           sensor_id, temperature / 100.0,
           (unsigned long long) balance_cents);

    printf("int is %zu bytes\\n", sizeof(int));
    return 0;
}`,
      "id=7 temp=-0.12 cents=5000000"
    ),
    scenarios: [
      sc(
        "Embedded sensor readings",
        "A 12-bit ADC result is stored in a signed 16-bit variable and later scaled.",
        "Using uint16_t makes the range explicit and prevents a signed shift from corrupting the value."
      ),
      sc(
        "Payments",
        "Prices are stored as floating-point euros and totals are one cent off.",
        "Store money as int64_t cents; floating-point cannot represent 0.10 exactly."
      ),
      sc(
        "Wire protocols",
        "A message header expects a 4-byte length field on every platform.",
        "Use uint32_t from stdint.h; plain int is 2 bytes on some embedded targets."
      ),
    ],
    keyPoints: [
      "Sizes are not guaranteed for int, long or char — stdint.h is",
      "Unsigned wraps, signed overflow is undefined behaviour",
      "Money belongs in integer minor units, not floats",
    ],
    tip:
      "Mention sizeof and the range, then give one concrete overflow story. Interviewers rarely want a list of types; they want proof you pick types deliberately.",
    diagram: flow("Choosing a type", [
      ["What are you storing?", "A count, an id, a measurement or text?"],
      ["Exact width needed?", "Use stdint.h types so the range is portable."],
      ["Fractional value?", "Use float or double, never ==, compare with an epsilon."],
      ["Money?", "Use integer minor units and a fixed-width signed type."],
    ]),
  },
  {
    topic: "Type conversion and type casting",
    prompt:
      "Explain implicit conversion, explicit casting and where narrowing loses data.",
    summary:
      "Implicit conversion happens automatically when types are mixed; an explicit cast tells the compiler you accept the conversion, but it does not make a lossy conversion safe.",
    analogy:
      "Widening is pouring a small cup into a bucket. Narrowing is pouring the bucket back into the cup — whatever does not fit is gone.",
    explanation: [
      "C promotes operands to a common type before arithmetic. Assigning a wider type to a narrower one truncates or reinterprets bits, and casting a pointer to an unrelated type can violate alignment or aliasing rules.",
      "Cast when you genuinely mean the conversion, and make the intent obvious with a comment. When converting strings, prefer `strtol` or `strtod` because they report where parsing stopped.",
    ],
    example: ex(
      "The integer-division bug",
      `#include <stdio.h>

int main(void) {
    int total = 7;
    int count = 2;

    printf("wrong: %d\\n", total / count);          // int division
    printf("right: %.2f\\n", (double) total / count); // cast then divide

    double price = 19.99;
    int rounded = (int) (price + 0.5);              // explicit narrowing
    printf("rounded: %d\\n", rounded);
    return 0;
}`,
      "wrong: 3\nright: 3.50\nrounded: 20"
    ),
    scenarios: [
      sc(
        "Invoice totals",
        "An average order value is computed with two ints and silently drops the decimals.",
        "Cast one operand to double before dividing, or keep the whole calculation in cents."
      ),
      sc(
        "Sensor scaling",
        "A raw ADC value is divided by 4095 to produce a 0–1 voltage.",
        "Cast the integer to float first; otherwise the result collapses to 0 or 1."
      ),
      sc(
        "Binary parsing",
        "A byte buffer is cast to a packet struct to read header fields.",
        "Prefer memcpy into an aligned struct; a direct cast can break alignment and aliasing rules."
      ),
    ],
    keyPoints: [
      "Implicit conversion follows the usual arithmetic conversions",
      "Narrowing truncates; it does not round",
      "A cast silences the warning, not the bug",
    ],
    tip:
      "Show you know the difference between a value conversion and a bit reinterpretation. Then mention strtol over atoi because atoi cannot report errors.",
  },
  {
    topic: "Operators and precedence",
    prompt:
      "How does operator precedence affect expression results, and where do candidates get it wrong?",
    summary:
      "Precedence decides which operator binds first; when it is unclear, parentheses are cheaper than a production bug.",
    analogy:
      "Precedence is grammar for maths. Without it, 'I saw the man with the telescope' has two meanings — parentheses pick one.",
    explanation: [
      "Multiplication binds before addition, shifts before comparisons, and `&&` before `||`. Assignment is right-associative, which is why `a = b = 0` works.",
      "Two traps appear constantly: `&` versus `==` (bitwise AND binds tighter than equality) and short-circuit evaluation. `i < n && a[i] == target` is safe only because `&&` stops before the out-of-bounds read.",
    ],
    example: ex(
      "Packed permission flags",
      `#include <stdio.h>

#define READ    (1u << 0)
#define WRITE   (1u << 1)
#define EXECUTE (1u << 2)

int main(void) {
    unsigned flags = READ | EXECUTE;

    if ((flags & WRITE) == 0) {
        printf("write denied\\n");
    }
    flags |= WRITE;      // grant
    flags &= ~EXECUTE;   // revoke
    printf("flags = %u\\n", flags);
    return 0;
}`,
      "write denied\nflags = 3"
    ),
    scenarios: [
      sc(
        "Access control",
        "Roles are stored as bit flags so a check is one AND operation.",
        "Always parenthesise the mask test: (flags & WRITE) == 0."
      ),
      sc(
        "Reporting",
        "A percentage calculation returns 0 because division happened before multiplication.",
        "Order operations deliberately: (a * 100) / total."
      ),
      sc(
        "Guard clauses",
        "A null check is combined with a dereference in one condition.",
        "Rely on && short-circuiting, and order the cheap safety check first."
      ),
    ],
    keyPoints: [
      "& and | bind tighter than == and !=",
      "&& and || short-circuit; & and | always evaluate both sides",
      "Use unsigned flags and parenthesise every mask test",
    ],
    tip:
      "Give the classic (flags & MASK) == 0 example. It shows precedence knowledge and a real security mindset in one line.",
    diagram: flow("Precedence ladder (high to low)", [
      ["Unary", "! ~ ++ -- and casts bind first."],
      ["Multiplicative", "* / % before + and -."],
      ["Additive", "+ and - group left to right."],
      ["Shift and relational", "<< >> then < <= > >=."],
      ["Equality", "== and !=. Bitwise & binds tighter than this."],
      ["Logical", "&& before ||, both short-circuit."],
      ["Assignment", "= and compound assignments are right-associative."],
    ]),
  },
  {
    topic: "Conditional statements",
    prompt:
      "When do you use if-else, switch or the ternary operator in C?",
    summary:
      "Use if for ranges and compound conditions, switch for one integer or enum value, and the ternary only for a short either-or value.",
    analogy:
      "if-else is a fork in the road; switch is a set of labelled doors; the ternary is a two-sided sign you can read at a glance.",
    explanation: [
      "switch compiles to a jump table for dense integer cases, but forgetting `break` falls through into the next case. Always handle `default`, even if it only logs an impossible value.",
      "Keep conditions positive and early-return guards short. Deep nesting hides the happy path and makes edge cases harder to review.",
    ],
    example: ex(
      "State machine with switch",
      `enum State { IDLE, CONNECTING, READY, FAILED };

const char *state_name(enum State s) {
    switch (s) {
    case IDLE:       return "idle";
    case CONNECTING: return "connecting";
    case READY:      return "ready";
    case FAILED:     return "failed";
    default:         return "unknown";
    }
}`,
      'state_name(READY) -> "ready"'
    ),
    scenarios: [
      sc(
        "HTTP status mapping",
        "An API layer converts an internal result code into a status and message.",
        "A switch with a default branch guarantees an unknown code still returns a safe response."
      ),
      sc(
        "Pricing tiers",
        "A discount depends on order value ranges, not exact values.",
        "Ranges belong in if-else; switch cannot express greater-than naturally."
      ),
      sc(
        "Input validation",
        "Multiple rules must all pass before a request is processed.",
        "Use early-return guards so each rule is one readable condition."
      ),
    ],
    keyPoints: [
      "switch needs integral or enum values, not ranges or strings",
      "Missing break is a fallthrough, sometimes intentional but always comment it",
      "A default branch turns an unknown value into a safe path",
    ],
    tip:
      "Say why switch is not a style preference: dense cases can become a jump table, and an exhaustive enum switch helps the compiler warn about new states.",
  },
  {
    topic: "Loops",
    prompt:
      "Compare for, while and do-while, and explain how you avoid off-by-one bugs.",
    summary:
      "for is for counted iteration, while for condition-driven work, and do-while when the body must run at least once.",
    analogy:
      "A for loop is a train with a known number of stops. A while loop keeps going until the sign says stop. do-while buys the ticket before asking whether the trip is needed.",
    explanation: [
      "Keep the loop bound in one place and derive indices from it. `<` is safer than `<=` for array bounds because it matches the half-open range [0, n).",
      "Infinite retry loops need a cap and a backoff. In C, `break` exits the loop and `continue` skips to the next iteration — make sure a continue still advances the counter.",
    ],
    example: ex(
      "Bounded retry with exponential backoff",
      `#include <stdio.h>
#include <unistd.h>

int try_connect(void);   // provided by the network module

int main(void) {
    int max_attempts = 4;

    for (int attempt = 0; attempt < max_attempts; attempt++) {
        int ok = try_connect();
        if (ok) {
            puts("connected");
            return 0;
        }
        sleep(1 << attempt);  // 1s, 2s, 4s
    }

    puts("giving up");
    return 1;
}`,
      "connected (after 1 retry) or giving up"
    ),
    scenarios: [
      sc(
        "Polling a device",
        "Firmware waits for a sensor to become ready, but must not hang forever.",
        "Use a bounded for loop with a delay; a bare while can block the whole system."
      ),
      sc(
        "Batch processing",
        "A million rows are exported in pages of 500.",
        "Loop while a page is full and advance the offset by the page size — one source of truth."
      ),
      sc(
        "Parsing a buffer",
        "A parser walks bytes until a terminator or the buffer ends.",
        "Check both the terminator and the index bound in the loop condition."
      ),
    ],
    keyPoints: [
      "Prefer half-open ranges: i < n",
      "Every retry loop needs a cap and a delay",
      "A continue must still move the loop toward termination",
    ],
    tip:
      "Walk through one iteration and one boundary case aloud. Interviewers use loops to test whether you reason about the first element, the last element and an empty input.",
  },
  {
    topic: "Functions and function arguments",
    prompt:
      "How are arguments passed in C, and how do you return more than one value?",
    summary:
      "C passes everything by value; arrays decay to pointers, and you return extra results through pointers supplied by the caller.",
    analogy:
      "Passing by value is photocopying a document. The function can write on the copy, but your original never changes.",
    explanation: [
      "A parameter is a local copy. Passing an int cannot modify the caller's int; passing a pointer copies the address, which lets the function reach the original storage.",
      "Declare prototypes in a header so every caller sees the same signature. Use `const` on input pointers to document that the function will not modify the data.",
    ],
    example: ex(
      "Returning success plus an output value",
      `#include <stdio.h>
#include <stdbool.h>

bool divide(int a, int b, int *out) {
    if (b == 0) return false;   // caller keeps its value
    *out = a / b;
    return true;
}

int main(void) {
    int result = 0;
    if (divide(10, 0, &result)) {
        printf("%d\\n", result);
    } else {
        puts("cannot divide by zero");
    }
    return 0;
}`,
      "cannot divide by zero"
    ),
    scenarios: [
      sc(
        "Pagination helper",
        "Several endpoints compute page offsets from page and size.",
        "One checked function prevents a divide-by-zero and keeps the API consistent."
      ),
      sc(
        "Validation layer",
        "A request must pass a chain of rules before reaching the database.",
        "Each rule is a pure function taking const input and returning a typed error."
      ),
      sc(
        "Callbacks",
        "A sort needs a custom comparator depending on the report.",
        "Function pointers let one sort implementation serve many orderings."
      ),
    ],
    keyPoints: [
      "Everything is passed by value; pointers are the way to mutate caller state",
      "const pointers document read-only inputs",
      "Prototypes belong in headers so the compiler checks every call",
    ],
    tip:
      "Demonstrate with swap. If a candidate says C supports pass-by-reference because of pointers, that is the exact follow-up an interviewer wants to correct.",
  },
  {
    topic: "Recursion",
    prompt:
      "How does recursion work, and how do you decide between recursion and iteration?",
    summary:
      "Recursion solves a problem by calling itself on a smaller input, with a base case that stops the descent.",
    analogy:
      "Recursion is Russian nesting dolls: open one, find a smaller doll, repeat until the tiny solid one — that is the base case.",
    explanation: [
      "Each call gets its own stack frame containing parameters, locals and the return address. Deep or unbounded recursion exhausts the stack; the fix is often an explicit loop or an iterative worklist.",
      "Recursion is the clearer choice for tree-shaped data: directories, expression trees, linked lists. It is a poor choice for linear data where a loop uses O(1) extra memory.",
    ],
    example: ex(
      "Recursion with an explicit base case",
      `#include <stdio.h>

long factorial(int n) {
    if (n <= 1) return 1;        // base case
    return n * factorial(n - 1); // smaller subproblem
}

int main(void) {
    printf("%ld\\n", factorial(5));
    return 0;
}`,
      "120"
    ),
    scenarios: [
      sc(
        "Directory walk",
        "A backup tool enumerates nested folders of unknown depth.",
        "Recursion mirrors the tree; guard the depth or switch to an explicit stack for very deep trees."
      ),
      sc(
        "Expression parser",
        "A calculator parses nested parentheses.",
        "A recursive descent parser reads naturally and keeps precedence rules local."
      ),
      sc(
        "Retry chains",
        "A workflow retries a step and embeds the remaining attempts in the call.",
        "Iteration or a bounded loop is safer — retries are linear, not tree-shaped."
      ),
    ],
    keyPoints: [
      "Every recursive function needs a base case that provably shrinks the input",
      "Frame size × depth is the stack cost",
      "Use recursion for trees, iteration for lines",
    ],
    tip:
      "Always state the base case and the recurrence before code. Then mention one failure mode: deep recursion and stack overflow.",
    diagram: flow("The recursion stack", [
      ["Call factorial(3)", "Frame pushed with n = 3."],
      ["Call factorial(2)", "Another frame, n = 2."],
      ["Call factorial(1)", "Base case returns 1 without another call."],
      ["Unwind", "Each frame multiplies and returns: 1 → 2 → 6."],
      ["Popped", "All frames released; the stack returns to its previous state."],
    ]),
  },
  {
    topic: "Arrays and multidimensional arrays",
    prompt:
      "How are arrays laid out in memory, and what changes with a two-dimensional array?",
    summary:
      "An array is one contiguous block of same-type elements; a 2D array is stored row by row in row-major order.",
    analogy:
      "A 2D array is a car park: row 0 fills first, then row 1 — the car park is still one flat piece of land.",
    explanation: [
      "C does not carry the array length at runtime. In most expressions an array name decays to a pointer to its first element, so `sizeof` inside a function sees only the pointer.",
      "Row-major order means iterating rows first is cache-friendly. Index math is `row * columns + column`, so bounds checks against both dimensions are the caller's job.",
    ],
    example: ex(
      "Passing a 2D array safely",
      `#include <stdio.h>

#define ROWS 2
#define COLS 3

int sum_matrix(int rows, int cols, int m[rows][cols]) {
    int total = 0;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            total += m[r][c];
    return total;
}

int main(void) {
    int grid[ROWS][COLS] = {{1, 2, 3}, {4, 5, 6}};
    printf("%d\\n", sum_matrix(ROWS, COLS, grid));
    return 0;
}`,
      "21"
    ),
    scenarios: [
      sc(
        "Image buffers",
        "A grayscale image is a 2D array of pixels traversed row by row.",
        "Row-major traversal keeps memory access sequential and cache-friendly."
      ),
      sc(
        "Leaderboards",
        "A report needs a rank per region per month.",
        "Keep the row and column counts in variables; passing only a pointer loses the shape."
      ),
      sc(
        "Ring buffers",
        "A device writes samples into a fixed circular array.",
        "The modulo index wraps cleanly, but the producer must never outrun the consumer."
      ),
    ],
    keyPoints: [
      "Arrays are contiguous and do not know their own length",
      "Array parameters decay to pointers — pass the length separately",
      "Row-major order rewards row-first traversal",
    ],
    tip:
      "Mention sizeof decay: sizeof(arr) works in the declaring scope but not through a function parameter. That one detail signals real C experience.",
  },
  {
    topic: "Strings and string manipulation",
    prompt:
      "What is a C string, and how do you manipulate one without a buffer overflow?",
    summary:
      "A C string is a char array ending in a NUL byte; every operation must respect the destination's capacity.",
    analogy:
      "A C string is a sentence with a full stop at the end. Lose the full stop and every reader keeps reading into the next paragraph.",
    explanation: [
      "The length is found by scanning for `\\0`, so work is proportional to the string, not stored. `strcpy` and `strcat` trust the destination; `snprintf` and `strncat` take a capacity and are far safer.",
      "For parsing, prefer `strtok_r` to reentrantly split a line, and copy tokens out before the next call. Remember that the terminator also needs space.",
    ],
    example: ex(
      "Bounded copy and tokenizing",
      `#define _POSIX_C_SOURCE 200809L
#include <stdio.h>
#include <string.h>

int main(void) {
    char src[] = "id=42,name=ada";
    char dest[32];

    snprintf(dest, sizeof dest, "%s", src);
    printf("copied: %s (%zu chars)\\n", dest, strlen(dest));

    char *save = NULL;
    for (char *tok = strtok_r(dest, ",", &save);
         tok != NULL;
         tok = strtok_r(NULL, ",", &save)) {
        puts(tok);
    }
    return 0;
}`,
      "copied: id=42,name=ada (14 chars)\nid=42\nname=ada"
    ),
    scenarios: [
      sc(
        "CSV import",
        "A line from an uploaded file is split into fields.",
        "Use strtok_r and validate the field count; strtok's hidden state breaks nested parsing."
      ),
      sc(
        "Command parsing",
        "A firmware shell tokenizes a command typed over serial.",
        "Copy tokens into owned buffers before the next parse and cap each field length."
      ),
      sc(
        "Building SQL or paths",
        "A filename is concatenated into a fixed buffer.",
        "Use snprintf with sizeof and check the returned length for truncation."
      ),
    ],
    keyPoints: [
      "The NUL terminator counts toward the buffer size",
      "strncpy may leave a string unterminated — snprintf is usually clearer",
      "strtok keeps global state; strtok_r is safe for nested parsing",
    ],
    tip:
      "Name one unsafe function and its bounded alternative. Then mention the off-by-one: capacity includes the terminator.",
  },
  {
    topic: "Pointers and pointer arithmetic",
    prompt:
      "Explain pointers, dereferencing and why pointer arithmetic is type-aware.",
    summary:
      "A pointer stores the address of an object; pointer arithmetic moves in units of the pointed-to type, not bytes.",
    analogy:
      "A pointer is a house address. Adding 1 to it does not move you one metre — it moves you to the next house on the street, whatever size that house is.",
    explanation: [
      "Dereferencing reads or writes the object at that address. `p + 1` advances by `sizeof(*p)` bytes, which is why an int pointer and a char pointer behave differently.",
      "Pointers are how C expresses output parameters, linked structures and buffer traversal. They are also how you get undefined behaviour: dangling pointers, out-of-bounds arithmetic, and dereferencing NULL.",
    ],
    example: ex(
      "Traversing a buffer with a pointer",
      `#include <stdio.h>

int sum(const int *values, size_t n) {
    int total = 0;
    const int *end = values + n;   // one past the last element

    for (const int *p = values; p < end; p++) {
        total += *p;
    }
    return total;
}

int main(void) {
    int readings[] = {4, 8, 15, 16, 23, 42};
    printf("%d\\n", sum(readings, 6));
    return 0;
}`,
      "108"
    ),
    scenarios: [
      sc(
        "Frame parsing",
        "A network packet is walked field by field with a moving pointer.",
        "Advance by the spec's field widths and check the remaining length before every read."
      ),
      sc(
        "In-place algorithms",
        "A driver reverses a byte buffer without allocating another one.",
        "Two pointers moving inward keep the operation O(1) extra space."
      ),
      sc(
        "Callback tables",
        "A device driver selects a handler from an array of function pointers.",
        "Keep the table const and sized from the same enum so indexing cannot drift."
      ),
    ],
    keyPoints: [
      "Pointer arithmetic scales by sizeof(*p)",
      "One-past-the-end is legal to form, illegal to dereference",
      "NULL is a value, not an address you may read",
    ],
    tip:
      "Draw the boxes. When a candidate can sketch an array, a pointer and the one-past-the-end rule, the rest of C follows.",
    diagram: flow("What a pointer holds", [
      ["Variable p", "Stored in the stack: a number that is an address."],
      ["Points to", "The address of the first element in the array."],
      ["Dereference *p", "Reads the value stored at that address."],
      ["p + 1", "Advances by sizeof(*p) bytes to the next element."],
      ["One past the end", "Valid to form and compare, never to dereference."],
    ]),
  },
  {
    topic: "Double pointers",
    prompt:
      "When do you need a pointer-to-pointer, and how do you use one safely?",
    summary:
      "A double pointer lets a function modify the caller's pointer — for a new head node, a replacement buffer, or a dynamically allocated 2D array.",
    analogy:
      "A single pointer is the address on a letter. A double pointer is how you tell the post office to change the address it has on file.",
    explanation: [
      "If a function must return a new pointer value, it needs the address of the caller's pointer. `char **out` is an output parameter: the function writes a pointer through it.",
      "Double pointers also describe arrays of pointers and 2D matrices. Freeing and allocating must happen in the right order, or you leak rows or lose the original pointer.",
    ],
    example: ex(
      "Insert at the head of a linked list",
      `#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

void push_front(Node **head, int value) {
    Node *node = malloc(sizeof *node);
    if (!node) return;
    node->value = value;
    node->next = *head;
    *head = node;      // changes the caller's pointer
}

int main(void) {
    Node *list = NULL;
    push_front(&list, 10);
    push_front(&list, 20);
    return 0;
}`,
      "list -> 20 -> 10 -> NULL"
    ),
    scenarios: [
      sc(
        "Linked structures",
        "A list insert or delete changes which node is first.",
        "Pass Node ** so the function can replace the head; passing Node * only changes the copy."
      ),
      sc(
        "Dynamic matrices",
        "A grid is allocated at runtime and returned to the caller.",
        "Use T ** for rows; free each row, then the row array, and set the pointer to NULL."
      ),
      sc(
        "Replacement buffers",
        "A read function grows a buffer when the input is larger than expected.",
        "Taking char **out lets the function realloc and publish the new address."
      ),
    ],
    keyPoints: [
      "Use ** when the function must change the pointer, not the pointee",
      "Always free inner allocations before the outer one",
      "After free, set the caller's pointer to NULL when ownership is unclear",
    ],
    tip:
      "The interview sentence is: one star changes the value, two stars change the pointer. Then show push_front.",
    diagram: flow("Levels of indirection", [
      ["int value", "The actual number in memory."],
      ["int *p", "Holds the address of value."],
      ["int **pp", "Holds the address of p."],
      ["*pp = other", "Changes what p points to for every caller."],
      ["**pp = 5", "Reaches value through both levels."],
    ]),
  },
  {
    topic: "Structures and unions",
    prompt:
      "Compare struct and union, and explain padding and member lifetime.",
    summary:
      "A struct stores all members side by side; a union stores members in the same memory, so only one is valid at a time.",
    analogy:
      "A struct is a form with separate boxes for name, age and city. A union is one box that holds either a passport or a driving licence — never both.",
    explanation: [
      "Struct members have independent storage; the compiler may insert padding to satisfy alignment, so `sizeof` can exceed the sum of members. Order members large-to-small to reduce padding.",
      "Union members alias the same bytes. A tagged union pairs the union with an enum discriminator so readers know which member is active — the C version of a discriminated union.",
    ],
    example: ex(
      "Tagged union for a sensor event",
      `#include <stdio.h>
#include <string.h>

typedef enum { TEMP, HUMIDITY } Kind;

typedef struct {
    Kind kind;
    union {
        double temperature;
        int humidity;
    } data;
} Reading;

void print(const Reading *r) {
    if (r->kind == TEMP)
        printf("temp=%.1f\\n", r->data.temperature);
    else
        printf("humidity=%d%%\\n", r->data.humidity);
}`,
      "temp=21.5"
    ),
    scenarios: [
      sc(
        "Network packets",
        "A header may carry either an IPv4 or IPv6 address in the same field.",
        "A union matches the wire format; a tag tells the parser which interpretation is valid."
      ),
      sc(
        "User records",
        "A profile always has an id, name and email.",
        "A struct is correct — all fields coexist and are read independently."
      ),
      sc(
        "Serialization",
        "A struct is written straight to disk and read on another build.",
        "Padding and endianness differ; serialize field by field or use a packed, documented format."
      ),
    ],
    keyPoints: [
      "struct = all members at once; union = one member at a time",
      "Padding is real bytes; sizeof is not the sum of fields",
      "Never read a union member that was not the last one written",
    ],
    tip:
      "Ask yourself whether fields coexist in a real record. If yes, struct; if it is one-of, union plus a tag.",
    diagram: flow("Memory layout", [
      ["struct { char, int, char }", "Likely 12 bytes: padding aligns the int."],
      ["Reorder { int, char, char }", "Likely 8 bytes: less padding, same fields."],
      ["union { double, int }", "Both start at the same address; size is the largest member."],
      ["Tagged union", "An enum next to the union records which member is active."],
    ]),
  },
  {
    topic: "Enumerations",
    prompt:
      "Why use enum instead of #define for a set of related constants?",
    summary:
      "An enum gives a related set of integer constants a type name, readable values and a single place to extend.",
    analogy:
      "An enum is a menu of allowed choices. #define is a pile of sticky notes that all happen to have numbers on them.",
    explanation: [
      "Enumerators are integer constants with block scope, and a variable of the enum type documents intent. Values start at 0 and increase by one unless you assign explicitly.",
      "C enums are weakly typed — any int can be assigned — so always handle a default branch. Explicit values matter when the numbers cross a boundary such as a file format or protocol.",
    ],
    example: ex(
      "Order state machine",
      `#include <stdio.h>

typedef enum {
    ORDER_NEW = 0,
    ORDER_PAID = 10,
    ORDER_SHIPPED = 20,
    ORDER_DONE = 30
} OrderState;

const char *label(OrderState s) {
    switch (s) {
    case ORDER_NEW:     return "new";
    case ORDER_PAID:    return "paid";
    case ORDER_SHIPPED: return "shipped";
    case ORDER_DONE:    return "done";
    }
    return "unknown";
}`,
      'label(ORDER_PAID) -> "paid"'
    ),
    scenarios: [
      sc(
        "Payment workflow",
        "An order moves through a fixed sequence of states.",
        "Enums name the states and a switch makes every transition explicit."
      ),
      sc(
        "Error codes",
        "A library returns success plus a small set of failures.",
        "An enum keeps codes grouped; reserve a range for each module to avoid collisions."
      ),
      sc(
        "Wire protocols",
        "Message types are numbers that must match a specification.",
        "Assign explicit values — reordering the enum must not silently change the protocol."
      ),
    ],
    keyPoints: [
      "Enum constants have block scope and can be used as array sizes",
      "C enums are not type-safe against arbitrary ints",
      "Assign explicit values when the number leaves the program",
    ],
    tip:
      "Say enum for compile-time names, switch for exhaustive handling, and default for the malformed value that always arrives eventually.",
  },
  {
    topic: "Dynamic memory allocation",
    prompt:
      "When should you allocate on the heap, and what ownership rules keep it safe?",
    summary:
      "Allocate on the heap when the size or lifetime is unknown at compile time; every allocation needs exactly one clear owner and one free.",
    analogy:
      "The stack is a hotel room released at checkout. The heap is a storage unit you rent — nobody cleans it up until you cancel the contract.",
    explanation: [
      "Heap memory persists until `free`, which makes it suitable for data that outlives a function. The price is manual lifetime management and the risk of leaks or use-after-free.",
      "Decide ownership at the API boundary: either the caller owns and frees, or the module owns and exposes a destroy function. Document it in the header, not only in the .c file.",
    ],
    example: ex(
      "Growing an array as data arrives",
      `#include <stdlib.h>

typedef struct {
    int *items;
    size_t len;
    size_t cap;
} IntVec;

int vec_push(IntVec *v, int value) {
    if (v->len == v->cap) {
        size_t next = v->cap ? v->cap * 2 : 8;
        int *grown = realloc(v->items, next * sizeof *grown);
        if (!grown) return 0;       // old buffer is still valid
        v->items = grown;
        v->cap = next;
    }
    v->items[v->len++] = value;
    return 1;
}

void vec_free(IntVec *v) {
    free(v->items);
    v->items = NULL;
    v->len = v->cap = 0;
}`,
      "push returns 1 on success, 0 if allocation fails"
    ),
    scenarios: [
      sc(
        "Variable-length sensor logs",
        "A run records a variable number of samples before uploading.",
        "Grow a heap buffer geometrically and free it after upload; the stack cannot hold an unknown count."
      ),
      sc(
        "String duplication",
        "A config loader returns a name that outlives the file buffer.",
        "strdup or an owned copy makes ownership explicit; a pointer into the file buffer becomes dangling."
      ),
      sc(
        "Parser trees",
        "An AST is built from tokens and used long after parsing.",
        "Heap-allocate nodes and provide a single recursive destroy function so cleanup is not forgotten."
      ),
    ],
    keyPoints: [
      "Heap = explicit lifetime, explicit cleanup",
      "Every allocation must have one documented owner",
      "Check for NULL and never lose the original pointer on realloc",
    ],
    tip:
      "Answer with ownership before syntax: who allocates, who frees, and what happens on the error path. That is what production reviews actually check.",
  },
  {
    topic: "malloc, calloc, realloc and free",
    prompt:
      "Compare malloc, calloc, realloc and free, and show the safe patterns for each.",
    summary:
      "malloc reserves raw bytes, calloc reserves and zeroes, realloc resizes, and free releases — always through a temporary pointer and exactly once.",
    analogy:
      "malloc rents an empty unit. calloc rents it and cleans it first. realloc moves you to a bigger unit. free ends the contract.",
    explanation: [
      "malloc does not initialise, so reading before writing is undefined. calloc multiplies the two arguments and can overflow, so validate counts first.",
      "realloc may move the block. Assign to a temporary: if it returns NULL, the original pointer is still valid and must be freed by the caller.",
    ],
    example: ex(
      "The safe realloc pattern",
      `#include <stdlib.h>

int grow(int **data, size_t old_n, size_t new_n) {
    int *tmp = realloc(*data, new_n * sizeof **data);
    if (!tmp) {
        return 0;          // *data is untouched
    }
    for (size_t i = old_n; i < new_n; i++) {
        tmp[i] = 0;
    }
    *data = tmp;
    return 1;
}

void release(int **data) {
    free(*data);
    *data = NULL;          // prevent a double free
}`,
      "grow returns 0 on failure; release is idempotent"
    ),
    scenarios: [
      sc(
        "Reading a file",
        "The buffer grows as lines arrive from a socket.",
        "Double the capacity with realloc and only publish the pointer after success."
      ),
      sc(
        "Zero-filled tables",
        "A lookup table must start as all zeros.",
        "calloc expresses that intent and avoids a separate memset; still check the allocation."
      ),
      sc(
        "Cleanup paths",
        "A function allocates three buffers and an error occurs after the second.",
        "Free in reverse order on a single cleanup label so no path forgets a buffer."
      ),
    ],
    keyPoints: [
      "free(NULL) is safe; double free is not",
      "realloc(NULL, n) behaves like malloc",
      "Set pointers to NULL after free to make misuse visible",
    ],
    tip:
      "Mention the realloc trap and the goto-cleanup pattern. Together they show you have written C that had to survive failure.",
    diagram: flow("Allocation lifecycle", [
      ["Allocate", "malloc or calloc returns a block or NULL."],
      ["Use", "Write before read; track the length separately."],
      ["Grow", "realloc through a temporary pointer."],
      ["Free", "Release once, in reverse order of allocation."],
      ["Null out", "Set the owner pointer to NULL to catch reuse."],
    ]),
  },
  {
    topic: "Stack and heap memory",
    prompt:
      "What lives on the stack versus the heap, and what are the failure modes of each?",
    summary:
      "The stack holds frames that are released automatically when a function returns; the heap holds blocks whose lifetime you control.",
    analogy:
      "The stack is a stack of trays in a cafeteria — last in, first out. The heap is a warehouse with numbered shelves.",
    explanation: [
      "Stack allocation is fast, bounded and automatic; its size is fixed at thread start, so large buffers or deep recursion overflow it. Heap allocation is flexible but slower and manually managed.",
      "Returning a pointer to a local variable is the classic stack bug: the frame is gone, but the address still looks valid until it is reused.",
    ],
    example: ex(
      "The dangling stack pointer",
      `#include <stdlib.h>

int *bad(void) {
    int local = 42;
    return &local;        // WRONG: frame dies on return
}

int *good(void) {
    int *heap = malloc(sizeof *heap);
    if (heap) *heap = 42;
    return heap;          // caller now owns it
}`,
      "good() must be freed by the caller"
    ),
    scenarios: [
      sc(
        "Large buffers",
        "An image-processing function declares a multi-megabyte array locally.",
        "Stack overflow or a silent crash; allocate large buffers on the heap."
      ),
      sc(
        "Configuration lifetime",
        "Parsed settings must outlive the loader function.",
        "Use heap memory or a long-lived static; a stack local disappears at return."
      ),
      sc(
        "Deep recursion",
        "A parser recurses on deeply nested input.",
        "Convert to an explicit worklist or cap the depth before the stack is exhausted."
      ),
    ],
    keyPoints: [
      "Stack: automatic, fast, fixed size per thread",
      "Heap: explicit, flexible, manual cleanup",
      "Never return the address of a local",
    ],
    tip:
      "Sketch the address space: text, data, heap growing up, stack growing down. Then point at the exact bug in returning a local.",
    diagram: flow("Process memory layout", [
      ["Text", "Compiled instructions, read-only."],
      ["Data", "Initialised globals and constants."],
      ["BSS", "Zero-initialised globals."],
      ["Heap", "malloc blocks; grows toward higher addresses."],
      ["Stack", "Function frames; grows toward lower addresses."],
    ]),
  },
  {
    topic: "Memory leaks",
    prompt:
      "How do memory leaks happen in C, and how do you find and prevent them?",
    summary:
      "A leak is an allocation whose last pointer is overwritten, lost or never freed; prevention is ownership design, detection is tools.",
    analogy:
      "A leak is a storage unit you keep paying for after losing the key. The space is gone even though you can no longer use it.",
    explanation: [
      "Common causes: returning early without freeing, overwriting the only pointer, reassigning before freeing, and error paths that skip cleanup.",
      "Use one cleanup path with `goto`, run AddressSanitizer or Valgrind in CI, and keep ownership documented per allocation. A leak per request becomes fatal in a long-running service.",
    ],
    example: ex(
      "Early return that skips cleanup",
      `#include <stdio.h>
#include <stdlib.h>

int read_all(FILE *f, char *buf, size_t n);   // declared elsewhere

int process(const char *path) {
    FILE *f = fopen(path, "r");
    if (!f) return -1;

    char *buf = malloc(1024);
    if (!buf) { fclose(f); return -1; }   // must free what exists

    if (!read_all(f, buf, 1024)) {
        free(buf);                        // error path frees too
        fclose(f);
        return -1;
    }

    free(buf);
    fclose(f);
    return 0;
}`,
      "Every exit path releases both resources"
    ),
    scenarios: [
      sc(
        "Long-running service",
        "A handler allocates a response buffer per request and returns early on validation failure.",
        "A few hundred bytes per request becomes gigabytes per day; centralise cleanup."
      ),
      sc(
        "realloc failure",
        "The code assigns realloc directly back to the only pointer.",
        "On failure the pointer becomes NULL and the original block is unreachable — use a temporary."
      ),
      sc(
        "Tests and CI",
        "A leak only appears under load and is hard to reproduce.",
        "Run the test binary under AddressSanitizer; leaks surface with the allocation stack."
      ),
    ],
    keyPoints: [
      "A leak is unreachable memory, not necessarily unfreed memory",
      "Free on every path, including errors",
      "Sanitizers turn leaks into immediate, located failures",
    ],
    tip:
      "Say how you would catch it, not only how it happens: ASan in CI, then a single cleanup path in code.",
  },
  {
    topic: "File handling",
    prompt:
      "How do you read and write files safely in C?",
    summary:
      "Open with the right mode, check every I/O call, read with a bounded function, and close on every path.",
    analogy:
      "A FILE* is a library card. You must check it was issued, return it when done, and not keep reading after it expires.",
    explanation: [
      "`fopen` returns NULL on failure and sets errno. `fgets` is preferred over `gets` because it takes a capacity; check for a newline to detect a truncated line.",
      "Text and binary modes differ on Windows. When writing structured data, decide on a format (CSV, length-prefixed binary) and version it, because struct layout is not portable.",
    ],
    example: ex(
      "Line-by-line copy with error checks",
      `#include <stdio.h>

int copy_file(const char *src, const char *dst) {
    FILE *in = fopen(src, "r");
    if (!in) return -1;

    FILE *out = fopen(dst, "w");
    if (!out) { fclose(in); return -1; }

    char line[256];
    while (fgets(line, sizeof line, in)) {
        if (fputs(line, out) == EOF) {
            fclose(in); fclose(out);
            return -1;
        }
    }

    int failed = ferror(in);
    fclose(in);
    fclose(out);
    return failed ? -1 : 0;
}`,
      "0 on success, -1 on any I/O failure"
    ),
    scenarios: [
      sc(
        "CSV export",
        "A report is streamed to disk rather than held in memory.",
        "Write line by line, check fputs, and close in a cleanup path."
      ),
      sc(
        "Config loading",
        "A daemon reads key=value settings at startup.",
        "Validate each line and report the line number; never trust file contents."
      ),
      sc(
        "Binary records",
        "A log is read back on another machine.",
        "Struct padding and endianness differ; use a documented layout or a portable format."
      ),
    ],
    keyPoints: [
      "fopen can fail — check for NULL and inspect errno",
      "fgets is bounded; gets is unsafe",
      "Close handles on every exit path",
    ],
    tip:
      "Mention buffering: fflush before a crash-sensitive write, and understand that fclose flushes.",
  },
  {
    topic: "Preprocessor directives",
    prompt:
      "What does the preprocessor do, and when should you use a macro instead of a function?",
    summary:
      "The preprocessor performs textual inclusion, substitution and conditional compilation before the compiler sees the code.",
    analogy:
      "The preprocessor is an editor with find-and-replace and a highlighter, working on the manuscript before the printer receives it.",
    explanation: [
      "`#include` pastes a header, `#define` substitutes text, and `#if`/`#ifdef` selects code for a build. Macros are untyped and have no scope.",
      "Parenthesise every parameter and the whole body, or precedence will bite. For small typed helpers prefer `static inline`; reserve macros for conditional compilation and stringification.",
    ],
    example: ex(
      "Debug logging that disappears in release",
      `#include <stdio.h>

#ifdef DEBUG
#define LOG(fmt, ...) \\
    fprintf(stderr, "[%s:%d] " fmt "\\n", __FILE__, __LINE__, __VA_ARGS__)
#else
#define LOG(fmt, ...) ((void) 0)
#endif

int main(void) {
    LOG("connected to %s", "db");
    return 0;
}`,
      "[main.c:10] connected to db  (debug build only)"
    ),
    scenarios: [
      sc(
        "Debug builds",
        "QA needs detailed logs while release binaries stay small.",
        "Guard logging with #ifdef DEBUG; a release build compiles the calls away."
      ),
      sc(
        "Platform code",
        "Windows and POSIX need different includes and syscalls.",
        "Use #if defined(_WIN32) around each implementation, never mix them at runtime."
      ),
      sc(
        "Header safety",
        "A header is included from several translation units.",
        "Include guards plus declarations only; definitions belong in one .c file."
      ),
    ],
    keyPoints: [
      "The preprocessor has no types and no scope",
      "Parenthesise macro arguments and the body",
      "Prefer static inline for small typed helpers",
    ],
    tip:
      "Explain one macro bug — LOG(x++) evaluating twice — then say static inline avoids it.",
  },
  {
    topic: "Header files",
    prompt:
      "What belongs in a header, and how do you prevent multiple-definition errors?",
    summary:
      "Headers declare the interface — types, prototypes, constants — while one source file defines the implementation.",
    analogy:
      "A header is a restaurant menu. The kitchen can change its process, but the menu is what every customer orders from.",
    explanation: [
      "Include guards (`#ifndef`/`#define`/`#endif`) or `#pragma once` stop a header being processed twice in one translation unit. Declarations may repeat; definitions may not.",
      "Keep the header minimal: forward-declare structs when possible and include only what the interface needs. Implementation-only helpers should be `static` inside the .c file.",
    ],
    example: ex(
      "A clean module boundary",
      `// counter.h
#ifndef COUNTER_H
#define COUNTER_H

typedef struct Counter Counter;

Counter *counter_new(void);
void counter_increment(Counter *c);
int counter_value(const Counter *c);
void counter_free(Counter *c);

#endif

// counter.c
#include "counter.h"
#include <stdlib.h>

struct Counter { int value; };

Counter *counter_new(void) {
    return calloc(1, sizeof(Counter));
}`,
      "The struct stays private; callers only see the pointer"
    ),
    scenarios: [
      sc(
        "Team modules",
        "Two developers need the same utility without duplicating code.",
        "Declare it once in a header and define it once in a .c file."
      ),
      sc(
        "Opaque types",
        "A library wants to change its struct layout without breaking callers.",
        "Expose a forward declaration and accessor functions; the layout stays private."
      ),
      sc(
        "Build errors",
        "A header defines a global variable and every file that includes it gets a duplicate symbol.",
        "Use `extern` in the header and one definition in a .c file."
      ),
    ],
    keyPoints: [
      "Declarations in headers, definitions in one source file",
      "Include guards or #pragma once on every header",
      "static keeps helpers private to a translation unit",
    ],
    tip:
      "If asked about duplicate symbols, the answer is almost always a definition in a header without extern or static.",
  },
  {
    topic: "Compilation and linking",
    prompt:
      "Describe the C build pipeline and the difference between a compile error, a link error and a runtime error.",
    summary:
      "Preprocess, compile, assemble and link turn source into an executable; each stage reports a different class of problem.",
    analogy:
      "Building a house: the architect's plan (source), the workshop making parts (compile), and the site joining them (link).",
    explanation: [
      "The preprocessor expands includes and macros, the compiler emits assembly, the assembler produces object files, and the linker resolves symbols across objects and libraries.",
      "A compile error means one translation unit is invalid. A link error means a symbol is missing or duplicated. A runtime error means the loaded program broke its own invariants — often memory.",
    ],
    example: ex(
      "Compile and link in two visible steps",
      `# compile each unit to an object file
gcc -Wall -Wextra -std=c11 -c main.c counter.c

# link the objects into one executable
gcc -o app main.o counter.o

# run with sanitizers during development
gcc -g -fsanitize=address,undefined -o app-debug main.c counter.c`,
      'undefined reference to `counter_new\' means the symbol was never linked'
    ),
    scenarios: [
      sc(
        "Undefined reference",
        "A prototype exists but the implementation is in a .c file that was not added to the build.",
        "Add the object to the link command or the build file — the compiler only checked the declaration."
      ),
      sc(
        "Duplicate symbol",
        "A global variable is defined in a header included by many files.",
        "Declare it extern in the header and define it once in one source file."
      ),
      sc(
        "Different behaviour by build",
        "A file compiles locally but fails in CI.",
        "Pin the standard, warnings-as-errors and optimisation flags so the pipeline is reproducible."
      ),
    ],
    keyPoints: [
      "Compile = one translation unit; link = all symbols together",
      "Headers are pasted by the preprocessor, not compiled separately",
      "-Wall -Wextra -fsanitize flags catch issues before production",
    ],
    tip:
      "Use a link error as the example: it proves you understand that the compiler never sees other .c files.",
    diagram: flow("From source to executable", [
      ["Preprocess", "Expand #include and macros into one translation unit."],
      ["Compile", "Check syntax and types, emit assembly."],
      ["Assemble", "Turn assembly into a relocatable object file."],
      ["Link", "Resolve symbols and combine objects and libraries."],
      ["Load", "The OS maps the executable and starts main."],
    ]),
  },
];

export default lessons;
