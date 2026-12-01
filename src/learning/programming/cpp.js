import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Classes and objects",
    prompt: "What is a class, and how does an object differ from it?",
    summary:
      "A class is a user-defined type describing data and behaviour; an object is one instance of that type with its own state.",
    analogy:
      "A class is a cookie cutter. Objects are the cookies — same shape, different icing and identity.",
    explanation: [
      "The class defines members: data (state) and functions (behaviour). Each object gets its own copy of the non-static data members, while member functions are shared code that receives `this`.",
      "Access specifiers control the interface. Keep data private and expose behaviour, so invariants are enforced in one place instead of at every call site.",
    ],
    example: ex(
      "A type with a real invariant",
      `#include <stdexcept>

class BankAccount {
public:
    explicit BankAccount(double opening) : balance_(opening) {
        if (opening < 0) throw std::invalid_argument("negative");
    }

    void deposit(double amount) {
        if (amount <= 0) throw std::invalid_argument("amount");
        balance_ += amount;
    }

    double balance() const { return balance_; }

private:
    double balance_;
};`,
      "balance() is a read-only member; balance_ is private"
    ),
    scenarios: [
      sc(
        "Domain modelling",
        "An order has a total that must equal the sum of its lines.",
        "Make the total private and update it only through add_line and remove_line."
      ),
      sc(
        "Resource wrappers",
        "A socket or file handle must always be released.",
        "A class with a destructor ties the resource lifetime to the object lifetime."
      ),
      sc(
        "Refactoring",
        "A struct is passed around and every caller edits its fields.",
        "Move the fields behind methods so a new rule is enforced everywhere at once."
      ),
    ],
    keyPoints: [
      "Class = type definition; object = instance with its own members",
      "Member functions share code but receive a specific this",
      "Private data plus public methods keeps invariants local",
    ],
    tip:
      "Answer in terms of invariants, not syntax. A class is valuable because it makes invalid states hard to represent.",
  },
  {
    topic: "Constructors and destructors",
    prompt:
      "Explain constructor types, member initialisation order and the role of a destructor.",
    summary:
      "A constructor establishes an object's invariants; a destructor releases what the object owns, and both run automatically.",
    analogy:
      "A constructor is opening a shop — lights on, stock counted. A destructor is closing it — everything switched off and locked.",
    explanation: [
      "Members initialise in declaration order, not in the order written in the initialiser list. `explicit` stops single-argument constructors from creating accidental implicit conversions.",
      "The destructor runs when an object leaves scope, in reverse order of construction. If a class owns a raw resource, the destructor must release it — but prefer RAII types that already do.",
    ],
    example: ex(
      "RAII with construction and destruction",
      `#include <cstdio>
#include <stdexcept>

class File {
public:
    explicit File(const char *path) : f_(std::fopen(path, "w")) {
        if (!f_) throw std::runtime_error("open failed");
    }

    ~File() { if (f_) std::fclose(f_); }

    File(const File &) = delete;             // no copies
    File &operator=(const File &) = delete;

private:
    std::FILE *f_;
};`,
      "The file closes automatically on every exit path"
    ),
    scenarios: [
      sc(
        "Database connections",
        "A connection must return to the pool even when a query throws.",
        "A destructor guarantees release during stack unwinding; manual close calls get skipped."
      ),
      sc(
        "Copy bugs",
        "Two objects own the same raw pointer and both delete it.",
        "Delete the copy operations or implement ownership with a smart pointer."
      ),
      sc(
        "Startup validation",
        "An object must never exist in an invalid state.",
        "Throw from the constructor instead of exposing an init() that callers may forget."
      ),
    ],
    keyPoints: [
      "Initialise members in declaration order",
      "Mark single-argument constructors explicit",
      "Destructors run during unwinding; they must not throw",
    ],
    tip:
      "Say RAII out loud. Interviewers want to hear that lifetime is tied to scope, not to a manual cleanup call.",
  },
  {
    topic: "Encapsulation",
    prompt:
      "What is encapsulation, and why is a public data member usually a design smell?",
    summary:
      "Encapsulation hides representation behind an interface, so invariants can change without breaking callers.",
    analogy:
      "A car's pedals are the interface. You do not reach into the engine bay to change speed — and the manufacturer can redesign the engine without retraining drivers.",
    explanation: [
      "Private data plus public methods let the class validate every change and evolve its representation. A public field couples every caller to the layout and allows invalid states.",
      "Encapsulation is not just getters and setters. Expose behaviour — `withdraw`, `applyDiscount` — rather than raw field access that reimplements the same rules everywhere.",
    ],
    example: ex(
      "Behaviour over raw setters",
      `class Temperature {
public:
    void setCelsius(double c) {
        if (c < -273.15) throw std::out_of_range("below absolute zero");
        celsius_ = c;
    }
    double celsius() const { return celsius_; }
    double fahrenheit() const { return celsius_ * 9.0 / 5.0 + 32.0; }

private:
    double celsius_ = 0.0;
};`,
      "setCelsius(-300) throws; callers cannot create an impossible value"
    ),
    scenarios: [
      sc(
        "Pricing rules",
        "Discounts must never make a total negative.",
        "Hide the total behind applyDiscount so the clamp lives in one method."
      ),
      sc(
        "API versions",
        "Storage changes from separate fields to a single value.",
        "Callers only use methods, so the representation can change without a rewrite."
      ),
      sc(
        "Validation",
        "Every caller validates email format slightly differently.",
        "Move the rule into the class and let it reject invalid input once."
      ),
    ],
    keyPoints: [
      "Encapsulation protects invariants, not just fields",
      "Expose behaviour instead of trivial getters and setters",
      "Private by default; widen access only with a reason",
    ],
    tip:
      "Distinguish encapsulation (hiding representation) from abstraction (hiding complexity). They often appear together but are not the same idea.",
  },
  {
    topic: "Inheritance",
    prompt:
      "When is inheritance the right tool, and what problems does it introduce?",
    summary:
      "Inheritance expresses an is-a relationship and reuses an interface; prefer composition when the goal is only code reuse.",
    analogy:
      "Inheritance is a family tree — a child is a kind of parent. Composition is LEGO: you build with parts instead of being born as one.",
    explanation: [
      "Public inheritance means a derived object can be used wherever the base is expected. That substitutability is the point, and it comes with rules: virtual destructors and no surprising overrides.",
      "Deep hierarchies become fragile because a base change can break every derived class. Composition with small interfaces is usually easier to test and evolve.",
    ],
    example: ex(
      "Inheritance for substitutable behaviour",
      `#include <string>

class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
};

class Circle : public Shape {
public:
    explicit Circle(double r) : r_(r) {}
    double area() const override { return 3.14159 * r_ * r_; }
private:
    double r_;
};`,
      "A Circle can be used anywhere a Shape is expected"
    ),
    scenarios: [
      sc(
        "Plugin systems",
        "Third-party modules implement a common interface.",
        "A base interface with a virtual destructor lets the host own plugins polymorphically."
      ),
      sc(
        "Reuse without is-a",
        "A Logger wants the parsing code from a Parser.",
        "Use composition: Logger owns a Parser instead of pretending to be one."
      ),
      sc(
        "Fragile base class",
        "A new base method changes behaviour in a derived override.",
        "Keep base classes small and contracts documented; prefer final where extension is not intended."
      ),
    ],
    keyPoints: [
      "Public inheritance means is-a and substitutability",
      "Base classes with virtual functions need virtual destructors",
      "Composition is the default for code reuse",
    ],
    tip:
      "If the sentence 'a X is a Y' sounds wrong, inheritance is probably wrong. Then mention virtual destructors.",
  },
  {
    topic: "Polymorphism",
    prompt:
      "Explain compile-time and runtime polymorphism in C++.",
    summary:
      "Compile-time polymorphism resolves calls via overloading and templates; runtime polymorphism resolves virtual calls through a vtable.",
    analogy:
      "Compile-time is a printed route chosen before you leave. Runtime is a GPS that decides the route while driving.",
    explanation: [
      "Overloading and templates produce distinct code at compile time, so there is no dispatch cost. Virtual functions store a pointer to a vtable per object and resolve the call at runtime.",
      "Runtime polymorphism is for behaviour that varies by type at run time; templates are for behaviour that varies by type at compile time. Mixing them casually produces large binaries and confusing errors.",
    ],
    example: ex(
      "One call, many implementations",
      `#include <iostream>
#include <vector>
#include <memory>

struct Animal {
    virtual ~Animal() = default;
    virtual void speak() const = 0;
};

struct Dog : Animal { void speak() const override { std::cout << "woof\\n"; } };
struct Cat : Animal { void speak() const override { std::cout << "meow\\n"; } };

void greet(const std::vector<std::unique_ptr<Animal>> &pets) {
    for (const auto &pet : pets) pet->speak();   // runtime dispatch
}`,
      "woof\nmeow"
    ),
    scenarios: [
      sc(
        "Payment providers",
        "Checkout supports several providers selected by configuration.",
        "A PaymentMethod interface with virtual charge() keeps checkout independent of each SDK."
      ),
      sc(
        "Serialization",
        "Many message types share encode and decode.",
        "Templates or overloads generate specialised code without a runtime lookup."
      ),
      sc(
        "Hot paths",
        "A virtual call per pixel is too slow.",
        "Prefer compile-time dispatch or batch operations when profiling shows dispatch overhead."
      ),
    ],
    keyPoints: [
      "Overloads and templates are compile-time",
      "Virtual functions are runtime dispatch via vtable",
      "Use runtime polymorphism for open-ended types, templates for performance",
    ],
    tip:
      "Interviewers often ask why a virtual call is slower. Answer: an indirect call and often a missed inlining opportunity — not 'because it is OOP'.",
  },
  {
    topic: "Abstraction",
    prompt:
      "What is abstraction, and how does an interface support it in C++?",
    summary:
      "Abstraction exposes what a component does and hides how it does it, so callers depend on a stable contract.",
    analogy:
      "You press a lift button. You do not need to know about motors, cables and pulleys — only the contract that pressing it moves the lift.",
    explanation: [
      "An abstract base class with pure virtual functions defines the contract. Callers program against it; implementations can change without touching call sites.",
      "Good abstractions are small and named after behaviour. A giant interface with ten methods forces every implementation to provide things it does not need.",
    ],
    example: ex(
      "Depending on a contract, not a vendor",
      `class EmailSender {
public:
    virtual ~EmailSender() = default;
    virtual void send(const std::string &to,
                      const std::string &body) = 0;
};

class SmtpSender : public EmailSender { /* ... */ };
class SesSender  : public EmailSender { /* ... */ };

void notify(EmailSender &sender, const std::string &user) {
    sender.send(user, "Welcome");
}`,
      "notify() never includes a vendor SDK"
    ),
    scenarios: [
      sc(
        "Vendor migration",
        "Email delivery moves from SMTP to a cloud provider.",
        "Callers use EmailSender; only the factory changes."
      ),
      sc(
        "Testing",
        "Unit tests must not hit a real payment gateway.",
        "A fake implementation of the same interface keeps tests fast and deterministic."
      ),
      sc(
        "Platform layers",
        "Desktop and mobile need different storage backends.",
        "One Storage interface, two implementations, chosen at startup."
      ),
    ],
    keyPoints: [
      "Abstract classes define contracts with pure virtual functions",
      "Depend on interfaces, not concrete vendors",
      "Small interfaces are easier to implement, fake and evolve",
    ],
    tip:
      "Link abstraction to testability. An interface you can fake is an interface you can unit test.",
  },
  {
    topic: "Function overloading",
    prompt:
      "How does C++ resolve overloaded functions, and what counts as a distinct signature?",
    summary:
      "Overloads share a name but differ in parameter types or count; return type alone is not enough to disambiguate.",
    analogy:
      "One word, several meanings according to context — 'bank' by a river or for money. The compiler reads the arguments as context.",
    explanation: [
      "The compiler ranks candidates by exact match, promotion, then conversion. Ambiguous conversions produce a compile error rather than picking arbitrarily.",
      "Related overloads should mean the same operation on different inputs. `print(int)` and `print(std::string)` are fine; `save` and `delete` under one name are not.",
    ],
    example: ex(
      "Overloads with a shared meaning",
      `#include <string>
#include <iostream>

void log(const std::string &message) {
    std::cout << "[text] " << message << '\\n';
}

void log(int code) {
    std::cout << "[code] " << code << '\\n';
}

void log(const std::string &message, int code) {
    std::cout << "[code " << code << "] " << message << '\\n';
}`,
      "log(\"timeout\") picks the string overload"
    ),
    scenarios: [
      sc(
        "Logging helpers",
        "Callers want to log text, codes or both.",
        "Overloads keep one verb while each signature stays readable."
      ),
      sc(
        "Math utilities",
        "clamp works for int and double.",
        "Overloads or a template express the same operation without duplicate names."
      ),
      sc(
        "API design",
        "Two operations have the same name but unrelated effects.",
        "Rename them — overloading should not hide different intent."
      ),
    ],
    keyPoints: [
      "Parameter list must differ; return type cannot distinguish overloads",
      "Exact match beats promotion, which beats conversion",
      "Ambiguity is a compile error, not a runtime choice",
    ],
    tip:
      "Mention that const and ref-qualifiers participate in overload resolution, but top-level const on a by-value parameter does not.",
  },
  {
    topic: "Operator overloading",
    prompt:
      "When should you overload an operator, and which ones should stay as functions?",
    summary:
      "Overload an operator only when its meaning is obvious and consistent with built-in types; prefer named functions otherwise.",
    analogy:
      "Overloading + for vectors is natural, like '+' on numbers. Overloading + to send an email is a puzzle, not an abstraction.",
    explanation: [
      "Arithmetic, comparison and stream operators on value types are good candidates. Assignment, subscript and call operators have strong conventional meanings.",
      "Prefer non-member `operator<<` for streams and non-member symmetric operators so both operands can convert. Return types should match expectations: `==` returns bool, `<<` returns the stream.",
    ],
    example: ex(
      "A value type with vector arithmetic",
      `struct Vec2 {
    double x = 0, y = 0;

    Vec2 operator+(const Vec2 &o) const { return {x + o.x, y + o.y}; }
    Vec2 &operator+=(const Vec2 &o) { x += o.x; y += o.y; return *this; }
    bool operator==(const Vec2 &o) const { return x == o.x && y == o.y; }
};

std::ostream &operator<<(std::ostream &os, const Vec2 &v) {
    return os << '(' << v.x << ", " << v.y << ')';
}`,
      "(1, 2) + (3, 4) prints (4, 6)"
    ),
    scenarios: [
      sc(
        "Money and dates",
        "Domain values need addition and comparison with the same rules as built-ins.",
        "Overload the arithmetic and comparison operators on an immutable value type."
      ),
      sc(
        "Matrix libraries",
        "Expression code should read like maths.",
        "Operators improve readability when the algebra is unambiguous."
      ),
      sc(
        "Debugging output",
        "Containers print as addresses in logs.",
        "A stream operator makes failures readable without a custom dump call."
      ),
    ],
    keyPoints: [
      "Overload only when the meaning is obvious",
      "Keep operator<< and symmetric operators non-member",
      "Never overload && or || — short-circuiting is lost",
    ],
    tip:
      "The three-question test: is it obvious, is it consistent with built-ins, and would a named function be clearer? If unsure, name it.",
  },
  {
    topic: "Virtual functions",
    prompt:
      "How does virtual dispatch work, and what does override and final protect?",
    summary:
      "A virtual function allows a derived override to be chosen at runtime through the object's vtable; override and final turn silent mistakes into compiler errors.",
    analogy:
      "The base class publishes a phone number. Each derived object carries its own directory entry pointing to the implementation it should call.",
    explanation: [
      "Each polymorphic object stores a hidden pointer to its class's vtable. Calling a virtual function loads the correct entry for the dynamic type, which costs an indirect jump.",
      "Constructors and destructors are special: virtual calls during construction resolve to the class being constructed. Mark overrides `override` so a signature mismatch is caught, and `final` where extension must stop.",
    ],
    example: ex(
      "Virtual dispatch and a virtual destructor",
      `struct Base {
    virtual ~Base() = default;
    virtual void draw() const = 0;
};

struct Button : Base {
    void draw() const override { /* render button */ }
};

void render(const Base &widget) {
    widget.draw();          // resolved at runtime
}`,
      "render(button) calls Button::draw"
    ),
    scenarios: [
      sc(
        "UI frameworks",
        "A container holds mixed widgets and renders each one.",
        "A virtual draw() keeps the container independent of every widget type."
      ),
      sc(
        "Deleting through a base pointer",
        "A unique_ptr<Base> owns a Derived object.",
        "Without a virtual destructor, the derived destructor never runs."
      ),
      sc(
        "Performance-sensitive code",
        "A virtual call appears in a hot render loop.",
        "Profile first; devirtualisation and final can help, but the design may simply not need runtime dispatch."
      ),
    ],
    keyPoints: [
      "Virtual call = indirect jump through the vtable",
      "Virtual destructor is required for polymorphic deletion",
      "override catches signature mismatches; final stops further overrides",
    ],
    tip:
      "Explain the vptr briefly and then the destructor rule. Both are common production bugs, not trivia.",
    diagram: flow("How a virtual call resolves", [
      ["Object", "Contains data plus a hidden pointer to its class vtable."],
      ["vtable", "A table of function pointers for the dynamic type."],
      ["Call draw()", "The compiler loads the matching slot and jumps."],
      ["Derived override", "Runs instead of the base implementation."],
      ["Destructor", "Virtual destructor ensures the derived part is cleaned up."],
    ]),
  },
  {
    topic: "Abstract classes",
    prompt:
      "What makes a class abstract, and when should an interface be pure virtual?",
    summary:
      "An abstract class has at least one pure virtual function and cannot be instantiated; it defines a contract for derived types.",
    analogy:
      "An abstract class is a job description. You cannot hire the description itself, only someone who fulfils it.",
    explanation: [
      "`= 0` makes a function pure virtual. Derived classes must implement it or remain abstract. The base can still provide shared, non-virtual helpers and state.",
      "Use an abstract base for a stable interface with a virtual destructor. If there is no shared state, an interface with only pure virtual functions is simplest to test and mock.",
    ],
    example: ex(
      "Interface plus shared helper",
      `class Repository {
public:
    virtual ~Repository() = default;
    virtual void save(const User &user) = 0;
    virtual User load(int id) const = 0;
};

class MemoryRepository : public Repository {
public:
    void save(const User &user) override { store_[user.id] = user; }
    User load(int id) const override { return store_.at(id); }
private:
    std::unordered_map<int, User> store_;
};`,
      "MemoryRepository satisfies the contract; Repository cannot be constructed"
    ),
    scenarios: [
      sc(
        "Hexagonal architecture",
        "The core must not depend on the database.",
        "Define a Repository interface in the core; implement it in the adapter layer."
      ),
      sc(
        "Test doubles",
        "Tests need a deterministic implementation.",
        "An abstract interface allows a fake that records calls and returns fixtures."
      ),
      sc(
        "Shared boilerplate",
        "Every implementation repeats the same validation.",
        "Put non-virtual helpers in the abstract base and keep only the varying steps pure virtual."
      ),
    ],
    keyPoints: [
      "Pure virtual = must override; class stays abstract",
      "Abstract classes can still have constructors and state",
      "Always give the base a virtual destructor",
    ],
    tip:
      "Mention the interface-segregation instinct: if a derived class must implement a method it does not use, the abstraction is too large.",
  },
  {
    topic: "Pointers and references",
    prompt:
      "Compare pointers and references in C++, and explain when each is the right parameter type.",
    summary:
      "A reference is an alias that must bind to an existing object; a pointer holds an address and can be null or reseated.",
    analogy:
      "A reference is a nickname for a person. A pointer is a note with a phone number — the note can be empty or updated.",
    explanation: [
      "References cannot be null or reseated, so they express a required, existing object with no ownership. Pointers can be null, can change target and can express optionality.",
      "For parameters, `const T&` avoids a copy for read-only inputs, `T&` expresses an output or in-place mutation, and `T*` signals optional or shared access. Smart pointers replace owning raw pointers.",
    ],
    example: ex(
      "Choosing the parameter type",
      `void print(const std::string &name);   // read-only, no copy
void fill(std::vector<int> &out);     // output parameter
void maybe_log(const std::string *msg); // optional; may be null

int x = 10;
int &alias = x;        // alias refers to x
int *ptr = nullptr;    // no object yet
ptr = &x;              // becomes valid later`,
      "References cannot be null; pointers can"
    ),
    scenarios: [
      sc(
        "Large objects",
        "A function receives a big config object it only reads.",
        "Pass const& to avoid the copy and document that it will not be modified."
      ),
      sc(
        "Optional dependencies",
        "A logger may or may not be configured.",
        "A pointer or std::optional expresses absence; a reference would force a dummy object."
      ),
      sc(
        "Ownership",
        "A class holds another object for its lifetime.",
        "Use a smart pointer or a value member, not a raw owning pointer."
      ),
    ],
    keyPoints: [
      "References must bind and cannot be reseated",
      "Pointers can be null, optional and reassigned",
      "const& for inputs, & for outputs, smart pointers for ownership",
    ],
    tip:
      "The API-signature answer impresses more than definitions: show the parameter types you would actually choose.",
  },
  {
    topic: "Templates",
    prompt:
      "How do templates enable generic code, and what is the cost?",
    summary:
      "A template is a compile-time recipe instantiated for the types you use; it removes runtime overhead but increases compile time and binary size.",
    analogy:
      "A template is a stencil. Each material gets its own cut, so the result is perfectly shaped — but each material needs its own cut.",
    explanation: [
      "The compiler generates a separate instantiation per type, so operations are resolved statically and can inline. Template code usually lives in headers because the definition must be visible at instantiation.",
      "Errors are discovered at compile time but can be long and indirect. Constraints such as requires-clauses or static_assert make requirements explicit and errors readable.",
    ],
    example: ex(
      "A constrained generic clamp",
      `#include <concepts>
#include <algorithm>

template <std::totally_ordered T>
constexpr T clamp(T value, T low, T high) {
    if (value < low) return low;
    if (value > high) return high;
    return value;
}

int a = clamp(15, 0, 10);          // int
double b = clamp(7.5, 0.0, 5.0);   // double`,
      "a = 10, b = 5.0"
    ),
    scenarios: [
      sc(
        "Math and containers",
        "The same logic must work for int, float and custom number types.",
        "A template gives one implementation with zero dispatch cost."
      ),
      sc(
        "Compile time and bloat",
        "Every translation unit instantiates a large template.",
        "Constrain it, move stable parts to non-template helpers, and watch build time."
      ),
      sc(
        "Type requirements",
        "A template fails inside a long error trace.",
        "State the requirement with a concept or static_assert so the error points at the caller."
      ),
    ],
    keyPoints: [
      "One instantiation per used type, all resolved at compile time",
      "Definitions usually belong in headers",
      "Constraints turn deep errors into readable requirements",
    ],
    tip:
      "Contrast templates with virtual dispatch: zero runtime cost but code duplication and slower compiles. Then say which you would choose for a pixel loop.",
    diagram: flow("Template instantiation", [
      ["Write template<T>", "The recipe exists once in source."],
      ["Call with int", "The compiler generates a version for int."],
      ["Call with double", "A second version is generated for double."],
      ["Optimise", "Types are known, so inlining and constant folding work."],
      ["Link", "Only the used instantiations end up in the binary."],
    ]),
  },
  {
    topic: "Exception handling",
    prompt:
      "How does C++ exception handling work, and what makes an exception-safe function?",
    summary:
      "Throwing unwinds the stack, destroying automatic objects, until a matching catch handles it; exception safety is about what state remains after that unwinding.",
    analogy:
      "An exception is an emergency evacuation. The building is cleared floor by floor (destructors) until someone takes charge (the catch).",
    explanation: [
      "Catch by reference (`const std::exception&`) to avoid slicing. RAII objects release resources during unwinding, which is why destructors must not throw.",
      "The basic guarantee is no leaks and valid state; the strong guarantee is all-or-nothing. Copy-and-swap is a common way to provide the strong guarantee for an update.",
    ],
    example: ex(
      "Unwinding with RAII",
      `#include <stdexcept>
#include <string>

std::string load(const std::string &path) {
    File file(path);                  // closes on every path
    if (!file.valid())
        throw std::runtime_error("invalid file: " + path);
    return file.read_all();
}

void run() {
    try {
        auto text = load("config.txt");
    } catch (const std::exception &e) {
        // log once at the boundary; do not swallow
    }
}`,
      "The File destructor runs even when the throw skips the rest of load()"
    ),
    scenarios: [
      sc(
        "Request boundary",
        "A web handler throws on bad input.",
        "Catch at the framework boundary, map to a status code, and let inner code throw freely."
      ),
      sc(
        "Partial updates",
        "A save writes three tables and fails on the third.",
        "Provide the strong guarantee: stage the work, then swap or commit atomically."
      ),
      sc(
        "Destructors",
        "Cleanup code throws during unwinding.",
        "Never let a destructor throw; log and release instead."
      ),
    ],
    keyPoints: [
      "Catch by const reference to avoid slicing",
      "Destructors must be noexcept in practice",
      "Strong guarantee = all-or-nothing; basic = valid but unspecified",
    ],
    tip:
      "Define exception safety in terms of invariants after unwinding, then give the copy-and-swap example.",
  },
  {
    topic: "STL containers",
    prompt:
      "How do you choose between vector, deque, list, map, unordered_map and set?",
    summary:
      "Pick a container by access pattern: vector for contiguous iteration, deque for both ends, list for stable node addresses, ordered maps for ranges and hash maps for average O(1) lookup.",
    analogy:
      "Containers are storage furniture: shelves for scanning, drawers for lookup, a conveyor for both ends. Match the furniture to how you move.",
    explanation: [
      "vector is the default: contiguous memory, cache-friendly iteration and cheap push_back. It reallocates, so pointers and iterators can be invalidated.",
      "map keeps keys ordered in a tree (O(log n)); unordered_map hashes (average O(1), worst O(n)). set is a map without values. list only wins with stable iterators and frequent splicing.",
    ],
    example: ex(
      "Same data, different access needs",
      `#include <vector>
#include <unordered_map>
#include <map>

std::vector<int> scores;                 // iterate and append
std::unordered_map<int, User> by_id;     // lookup by id
std::map<std::string, int> by_name;      // ordered range queries

scores.push_back(90);
by_id[42] = User{"ada"};
by_name["ada"] = 42;`,
      "scores is contiguous; by_id hashes; by_name stays sorted"
    ),
    scenarios: [
      sc(
        "Dashboards",
        "A list is rendered in order and filtered by id.",
        "Keep vector for display order and an unordered_map for id lookup."
      ),
      sc(
        "Leaderboards",
        "The UI needs the top ten scores sorted by name.",
        "map or a sorted vector gives ordered traversal; unordered_map cannot answer range queries."
      ),
      sc(
        "Stable references",
        "Pointers to items must stay valid while others are inserted.",
        "list or deque may be appropriate, but measure before accepting the cache cost."
      ),
    ],
    keyPoints: [
      "vector is the default unless you need something specific",
      "map is ordered O(log n); unordered_map is average O(1)",
      "Reallocation invalidates vector iterators and pointers",
    ],
    tip:
      "Give the access pattern first, then the container. Naming vector before knowing how it is used signals inexperience.",
  },
  {
    topic: "Iterators",
    prompt:
      "What are iterator categories, and how do they connect containers to algorithms?",
    summary:
      "Iterators are a uniform way to traverse a range; their category (input, forward, bidirectional, random-access, contiguous) determines which algorithms are valid.",
    analogy:
      "An iterator is a bookmark that can move. A novel lets you jump to any page; a scroll only lets you roll forward.",
    explanation: [
      "A pair of iterators defines a half-open range [begin, end). Algorithms such as sort need random-access iterators; find only needs input. Using the wrong container fails at compile time.",
      "Invalidation rules matter: inserting into a vector may invalidate every iterator; inserting into a list does not. Never keep an iterator across a mutation unless the container guarantees stability.",
    ],
    example: ex(
      "Range-based and explicit iteration",
      `#include <algorithm>
#include <vector>

std::vector<int> values{5, 1, 4, 2};

std::sort(values.begin(), values.end());          // random access

auto it = std::find(values.begin(), values.end(), 4);
if (it != values.end()) {
    int index = std::distance(values.begin(), it);
}

for (const int &value : values) { /* ... */ }`,
      "sorted: 1, 2, 4, 5"
    ),
    scenarios: [
      sc(
        "Generic algorithms",
        "A report needs filtering, sorting and transforming.",
        "Iterator-based standard algorithms avoid hand-written loops and off-by-one errors."
      ),
      sc(
        "Erasing while iterating",
        "A loop removes expired sessions from a vector.",
        "Use the erase-remove idiom; erasing inside a for loop invalidates the iterator."
      ),
      sc(
        "Container swap",
        "A list is replaced by a vector during optimisation.",
        "Algorithms written against iterator categories keep working; index code may not."
      ),
    ],
    keyPoints: [
      "Ranges are [begin, end); end is one past the last element",
      "Algorithm requirements are checked by iterator category",
      "Invalidation depends on the container operation",
    ],
    tip:
      "Mention the erase-remove idiom as a concrete invalidation story. It appears in real code reviews constantly.",
  },
  {
    topic: "Lambda expressions",
    prompt:
      "What is a lambda, what does a capture list do, and what are the lifetime traps?",
    summary:
      "A lambda is an inline callable with an optional capture list; captures are stored in the closure, so dangling references are the main risk.",
    analogy:
      "A lambda is a sticky note with instructions. The capture list says which tools you glue to the note — if you glue a tool that later disappears, the note is useless.",
    explanation: [
      "`[&]` captures by reference, `[=]` by copy, and explicit captures such as `[this]` or `[x, &y]` document intent. Captures are fixed when the lambda is created.",
      "A lambda that outlives its scope must not capture locals by reference. For deferred work such as callbacks or threads, capture by value or move owned state into the closure.",
    ],
    example: ex(
      "Sorting with a captured threshold",
      `#include <algorithm>
#include <vector>

void keep_recent(std::vector<int> &scores, int threshold) {
    std::sort(scores.begin(), scores.end(),
        [threshold](int a, int b) {
            bool a_ok = a >= threshold;
            bool b_ok = b >= threshold;
            if (a_ok != b_ok) return a_ok;   // valid first
            return a > b;
        });
}`,
      "Scores below the threshold sort last"
    ),
    scenarios: [
      sc(
        "Custom sorting",
        "A report needs a comparator that depends on user filters.",
        "A lambda captures the filter and keeps the sort call next to the logic."
      ),
      sc(
        "Async callbacks",
        "A callback runs after the function returns.",
        "Capture by value or move; capturing a local by reference leaves a dangling reference."
      ),
      sc(
        "UI events",
        "A button handler needs the current object.",
        "Capturing this can outlive the object; use a weak reference or scoped connection."
      ),
    ],
    keyPoints: [
      "Capture by reference for immediate use, by value for deferred use",
      "The closure stores captures, not the original scope",
      "Prefer explicit captures over [=] or [&] in non-trivial code",
    ],
    tip:
      "The killer follow-up is 'what happens when the callback runs later?'. Answer with lifetime, not syntax.",
  },
  {
    topic: "Smart pointers",
    prompt:
      "Compare unique_ptr, shared_ptr and weak_ptr, and explain ownership.",
    summary:
      "unique_ptr expresses exclusive ownership with no overhead, shared_ptr shares ownership via reference counting, and weak_ptr observes without keeping the object alive.",
    analogy:
      "unique_ptr is a single key. shared_ptr is a key ring shared by several people. weak_ptr is a window — you can look, but you cannot unlock.",
    explanation: [
      "unique_ptr deletes when destroyed and cannot be copied, only moved. shared_ptr keeps a control block with a strong count; the object dies when the last owner releases it.",
      "weak_ptr breaks reference cycles: it observes a shared object without incrementing the count and must be locked before use. Prefer make_unique and make_shared for exception safety.",
    ],
    example: ex(
      "Ownership choices in one place",
      `#include <memory>
#include <vector>

class Session;

class Server {
public:
    void add(std::unique_ptr<Session> session) {
        sessions_.push_back(std::move(session));
    }
private:
    std::vector<std::unique_ptr<Session>> sessions_;
};

std::shared_ptr<Config> config = std::make_shared<Config>();
std::weak_ptr<Config> observer = config;   // does not own`,
      "Server exclusively owns sessions; config is shared but observed weakly"
    ),
    scenarios: [
      sc(
        "Object graphs",
        "A parent owns children and each child points back to the parent.",
        "unique_ptr for the owning direction, raw pointer or weak_ptr for the back reference."
      ),
      sc(
        "Caches",
        "An entry can be evicted while readers still hold a handle.",
        "shared_ptr for readers, weak_ptr in the cache so eviction actually frees memory."
      ),
      sc(
        "API boundaries",
        "A factory returns a new object.",
        "Return unique_ptr to show the caller owns it; converting to shared_ptr is possible when needed."
      ),
    ],
    keyPoints: [
      "unique_ptr = exclusive, zero-overhead, movable only",
      "shared_ptr = shared ownership with atomic reference counting",
      "weak_ptr = observe without extending lifetime; lock before use",
    ],
    tip:
      "Say ownership first, then the pointer type. If nobody owns it, you probably want a raw pointer or reference, not shared_ptr.",
  },
  {
    topic: "Move semantics",
    prompt:
      "What problem do move semantics solve, and when is a move actually performed?",
    summary:
      "Move semantics transfer resources from a temporary instead of copying them, turning expensive deep copies into cheap pointer swaps.",
    analogy:
      "Copying is photocopying every page. Moving is handing over the original folder — the new owner keeps it and the old one is empty.",
    explanation: [
      "An rvalue reference (`T&&`) can bind to temporaries and enables a move constructor. A moved-from object must remain valid and destructible, though its value is unspecified.",
      "Mark moves `noexcept` so vector reallocation uses them instead of copying. `std::move` is only a cast to rvalue; it does not move anything by itself.",
    ],
    example: ex(
      "A buffer that moves instead of copies",
      `#include <utility>

class Buffer {
public:
    explicit Buffer(std::size_t n) : data_(new int[n]), size_(n) {}
    ~Buffer() { delete[] data_; }

    Buffer(const Buffer &) = delete;
    Buffer &operator=(const Buffer &) = delete;

    Buffer(Buffer &&other) noexcept
        : data_(other.data_), size_(other.size_) {
        other.data_ = nullptr;
        other.size_ = 0;
    }

private:
    int *data_;
    std::size_t size_;
};

Buffer make() { return Buffer(1024); }   // moved, not copied`,
      "The new buffer takes the pointer; the temporary is left empty"
    ),
    scenarios: [
      sc(
        "Large collections",
        "A function returns a vector of results.",
        "Return by value and rely on move or elision; do not return a heap pointer just to avoid a copy."
      ),
      sc(
        "Push into a vector",
        "A vector reallocates and copies every element.",
        "A noexcept move constructor keeps reallocation cheap and predictable."
      ),
      sc(
        "Ownership transfer",
        "A parser hands a built tree to the consumer.",
        "std::move transfers the unique_ptr; copying would be impossible by design."
      ),
    ],
    keyPoints: [
      "Move transfers resources; the source stays valid but unspecified",
      "std::move is a cast, not an operation",
      "Mark move operations noexcept for container efficiency",
    ],
    tip:
      "Distinguish copy elision (no constructor call at all) from a move. Compilers often elide returns entirely.",
    diagram: flow("What happens on a move", [
      ["Temporary exists", "It owns a heap buffer and will soon die."],
      ["Bind T&&", "The move constructor accepts the temporary."],
      ["Steal pointers", "The new object copies the pointer values."],
      ["Reset source", "The temporary is set to empty so it frees nothing."],
      ["Destroy source", "Its destructor is now harmless."],
    ]),
  },
  {
    topic: "Memory management",
    prompt:
      "How do you manage memory safely in modern C++?",
    summary:
      "Prefer automatic storage and RAII types; use containers and smart pointers so deallocation is tied to scope rather than to manual calls.",
    analogy:
      "Manual new/delete is juggling knives. RAII is putting each knife in a sheath attached to the knife — it is put away automatically.",
    explanation: [
      "Stack objects and standard containers cover most needs. When you need the heap for polymorphism or shared lifetime, wrap it in unique_ptr or shared_ptr.",
      "If you write a class that owns a resource, follow the rule of zero: let members manage themselves. Otherwise implement all five special members consistently, or delete the ones that must not exist.",
    ],
    example: ex(
      "Rule of zero in practice",
      `#include <memory>
#include <string>
#include <vector>

class Document {
public:
    Document(std::string title) : title_(std::move(title)) {}
    // no destructor, copy or move needed: members handle it

private:
    std::string title_;
    std::vector<std::string> lines_;
    std::unique_ptr<Renderer> renderer_;
};`,
      "No manual new, delete or special members"
    ),
    scenarios: [
      sc(
        "Plugin objects",
        "A host creates and destroys backend implementations at runtime.",
        "unique_ptr with a custom deleter expresses ownership and keeps cleanup automatic."
      ),
      sc(
        "Legacy APIs",
        "A C library returns a handle that needs a destroy call.",
        "Wrap it in a small RAII class immediately so every later path is safe."
      ),
      sc(
        "Leak hunts",
        "A long-running service slowly grows in memory.",
        "Use sanitizers and heap profiling; the bug is usually an ownership gap, not a missing delete."
      ),
    ],
    keyPoints: [
      "Automatic storage first, containers second, smart pointers when needed",
      "Rule of zero: let members manage resources",
      "Every raw allocation needs a single clear owner",
    ],
    tip:
      "Describe layers: stack, container, smart pointer, raw new. You should almost never need the last one.",
  },
];

export default lessons;
