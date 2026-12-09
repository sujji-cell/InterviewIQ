/**
 * Curated Role-Based Technical Quiz Bank
 * - Supports all 10 target roles with exactly 10 high-signal MCQs per role
 * - Deterministic correctOptionIndex stored server-side only (stripped prior to submission)
 */

export const SUPPORTED_ROLES = [
  "MERN Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Java Developer",
  "Python Developer",
  "Software Engineer",
  "Data Analyst",
  "Machine Learning Engineer",
  "AI Engineer",
];

export const ROLE_QUIZ_BANKS = {
  "MERN Stack Developer": [
    {
      statement: "In MongoDB, what is the primary performance trade-off of adding multiple secondary indexes to a write-heavy collection?",
      options: [
        "Indexes prevent aggregation pipelines from running on the collection",
        "Each insert, update, or delete must also update every relevant index, increasing write overhead and RAM usage",
        "Queries can no longer filter on unindexed fields",
        "Documents become limited to 1 MB instead of 16 MB"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "MongoDB",
      explanation: "Indexes accelerate reads but require extra storage/RAM and additional write operations whenever indexed fields change."
    },
    {
      statement: "Which MongoDB aggregation stage should typically be placed as early as possible in a pipeline to minimize documents processed downstream?",
      options: ["$project", "$group", "$match", "$unwind"],
      correctOptionIndex: 2,
      difficulty: "Easy",
      topic: "MongoDB",
      explanation: "Placing $match early filters documents upfront and allows MongoDB to leverage collection indexes."
    },
    {
      statement: "In Express.js, what distinguishes an error-handling middleware function from a regular middleware function?",
      options: [
        "It must be registered using app.error() instead of app.use()",
        "It accepts exactly four parameters: (err, req, res, next)",
        "It must be declared before all route handlers",
        "It automatically catches rejected promises only if named handleError"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Express.js",
      explanation: "Express identifies error-handling middleware specifically by its 4-argument signature (err, req, res, next)."
    },
    {
      statement: "What happens in Express if a middleware neither ends the request-response cycle nor calls next()?",
      options: [
        "Express automatically sends HTTP 204 No Content after 1 second",
        "Express skips to the final error middleware",
        "The incoming HTTP request hangs until the client or server times out",
        "Express immediately invokes the next matching route"
      ],
      correctOptionIndex: 2,
      difficulty: "Easy",
      topic: "Express.js",
      explanation: "Every Express middleware must either finalize the response or pass control with next() to avoid hanging requests."
    },
    {
      statement: "In React, why should you return a cleanup function from useEffect when setting up subscriptions or event listeners?",
      options: [
        "To force the component to re-render immediately after unmount",
        "To prevent memory leaks and stale listeners when dependencies change or the component unmounts",
        "Because React throws a syntax error if useEffect returns undefined",
        "To batch multiple setState calls into one render"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "React",
      explanation: "The cleanup function runs before re-executing the effect and on unmount, clearing timers, listeners, or subscriptions."
    },
    {
      statement: "Why is mutating state arrays directly (e.g., items.push(x); setItems(items)) an anti-pattern in React?",
      options: [
        "Array.prototype.push is disabled in strict mode",
        "React compares state references with Object.is; keeping the same array reference can skip re-rendering",
        "It converts the array into an immutable Proxy",
        "It deletes existing DOM keys on child elements"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "React",
      explanation: "React relies on reference equality checks to detect state updates; mutating in place preserves the same reference."
    },
    {
      statement: "In the Node.js event loop, which callback executes first after synchronous code finishes?",
      options: [
        "setTimeout(fn, 0)",
        "setImmediate(fn)",
        "Promise.resolve().then(fn) microtask",
        "fs.readFile callback"
      ],
      correctOptionIndex: 2,
      difficulty: "Medium",
      topic: "Node.js",
      explanation: "Microtasks (such as resolved Promise callbacks and process.nextTick) drain immediately before moving to the next event loop phase."
    },
    {
      statement: "Why can CPU-intensive synchronous computation inside a single Node.js route degrade performance for all concurrent users?",
      options: [
        "Node.js spawns a new OS process per request and runs out of PIDs",
        "JavaScript executes on a single main thread, blocking the event loop from serving other requests",
        "Express locks all database connections during synchronous loops",
        "HTTP keep-alive sockets automatically close during loops"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Node.js",
      explanation: "Blocking the single-threaded event loop stalls I/O callbacks and incoming requests until the CPU work completes."
    },
    {
      statement: "Why is storing a JWT inside an HttpOnly cookie generally safer against XSS than storing it in localStorage?",
      options: [
        "HttpOnly cookies are encrypted with RSA by the browser",
        "Client-side JavaScript cannot read HttpOnly cookies via document.cookie",
        "HttpOnly cookies cannot be sent over HTTP requests",
        "localStorage is cleared every time a page reloads"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Web Fundamentals",
      explanation: "HttpOnly prevents injected client-side scripts from directly reading and exfiltrating session tokens."
    },
    {
      statement: "Which HTTP status code best indicates that a client sent syntactically valid JSON, was authenticated, but lacks permission to access a specific resource?",
      options: ["400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found"],
      correctOptionIndex: 2,
      difficulty: "Easy",
      topic: "Web Fundamentals",
      explanation: "401 indicates missing or invalid authentication; 403 indicates the authenticated caller is not authorized for that resource."
    }
  ],

  "Frontend Developer": [
    {
      statement: "Which HTML element provides built-in landmark semantics for the primary content unique to a document?",
      options: ["<section>", "<main>", "<article>", "<div role='body'>"],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "HTML",
      explanation: "The <main> landmark identifies the dominant content of the page for screen readers and keyboard skip links."
    },
    {
      statement: "Why is animating CSS transform and opacity generally smoother than animating top, left, or width?",
      options: [
        "transform and opacity can be handled on the GPU compositor thread without triggering layout reflow",
        "top and left are deprecated in CSS3",
        "opacity disables browser repainting permanently",
        "transform automatically enables 120Hz monitor refresh rates"
      ],
      correctOptionIndex: 0,
      difficulty: "Medium",
      topic: "CSS",
      explanation: "Layout properties trigger reflow and repaint on every frame, whereas transform/opacity typically only require compositing."
    },
    {
      statement: "What is the main difference between CSS Grid and Flexbox?",
      options: [
        "Flexbox cannot wrap items onto multiple lines",
        "Grid is designed for two-dimensional layouts (rows and columns simultaneously), while Flexbox excels at one-dimensional flow",
        "Grid does not support gap spacing",
        "Flexbox only works on inline elements"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "CSS",
      explanation: "CSS Grid controls both row and column tracks simultaneously, whereas Flexbox distributes space along a single primary axis."
    },
    {
      statement: "What does event delegation in JavaScript take advantage of?",
      options: [
        "Event bubbling up to a shared ancestor element",
        "Web Workers running DOM handlers off-thread",
        "Synchronous mutation observers",
        "Shadow DOM encapsulation"
      ],
      correctOptionIndex: 0,
      difficulty: "Easy",
      topic: "JavaScript",
      explanation: "Attaching one listener to a parent handles events bubbling up from dynamically added or numerous child elements."
    },
    {
      statement: "What is a closure in JavaScript?",
      options: [
        "A block statement that prevents garbage collection globally",
        "A function bundled together with references to its surrounding lexical scope",
        "A class constructor with private static fields only",
        "A syntax for immediately terminating an async generator"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "JavaScript",
      explanation: "Closures allow inner functions to retain access to variables from their outer lexical environment even after the outer function returns."
    },
    {
      statement: "In React, why should array indices be avoided as keys when list items can be reordered, inserted, or deleted?",
      options: [
        "React does not allow numeric keys",
        "Indices shift on mutation, causing React to reuse the wrong component instances and corrupt local state",
        "Numeric keys disable CSS transitions",
        "It increases bundle size during Vite compilation"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "React",
      explanation: "Stable unique IDs let React reconcile moved or removed list items without mismatching internal component state."
    },
    {
      statement: "When is useMemo actually beneficial in a React component?",
      options: [
        "On every single variable declaration to eliminate garbage collection",
        "To cache an expensive calculation or stabilize an object/array reference passed to memoized children or effect dependencies",
        "To fetch data asynchronously from an API",
        "To replace useState for form inputs"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "React",
      explanation: "useMemo avoids redundant expensive computation or unnecessary downstream re-renders caused by referential inequality."
    },
    {
      statement: "What triggers a browser CORS preflight OPTIONS request?",
      options: [
        "Every GET request to any external image",
        "Cross-origin requests with non-simple methods (like PUT/DELETE) or custom headers (like Authorization or application/json)",
        "Same-origin POST requests with FormData",
        "Loading a local CSS stylesheet"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Browser Fundamentals",
      explanation: "Browsers issue an OPTIONS preflight whenever a cross-origin request falls outside the simple request safelist."
    },
    {
      statement: "What does Cumulative Layout Shift (CLS) measure in Core Web Vitals?",
      options: [
        "Time until the JavaScript bundle finishes parsing",
        "Unexpected visual movement of page elements during loading and interaction",
        "Total number of CSS rules parsed by the engine",
        "Server round-trip latency for API requests"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Browser Fundamentals",
      explanation: "CLS quantifies visual instability caused by elements shifting unexpectedly (such as images without reserved dimensions)."
    },
    {
      statement: "In responsive design, what is the purpose of `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">`?",
      options: [
        "It locks zooming permanently for accessibility",
        "It instructs mobile browsers to match the CSS viewport width to the device width at a 1:1 scale",
        "It loads mobile-only JavaScript polyfills",
        "It forces dark mode on mobile devices"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Responsive Design",
      explanation: "Without the viewport meta tag, mobile browsers render pages at a virtual desktop width (~980px) and zoom out."
    }
  ],

  "Backend Developer": [
    {
      statement: "Which HTTP method is defined by the HTTP specification as both safe and idempotent?",
      options: ["POST", "PATCH", "GET", "DELETE"],
      correctOptionIndex: 2,
      difficulty: "Easy",
      topic: "REST APIs",
      explanation: "GET is safe (no server state mutation expected) and idempotent (repeating it yields the same resource state)."
    },
    {
      statement: "What is the primary purpose of database connection pooling in a backend service?",
      options: [
        "Encrypting SQL queries before transmission",
        "Reusing established database connections across requests to avoid expensive TCP/auth handshake overhead",
        "Automatically sharding tables across regions",
        "Replacing the need for database indexes"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Databases",
      explanation: "Opening a fresh DB connection per HTTP request is slow and exhausts DB limits; pools reuse warm connections."
    },
    {
      statement: "What is the N+1 query problem in ORM-backed APIs?",
      options: [
        "Running one query to fetch N parent records and then N additional queries to fetch each parent's related child records",
        "Adding one extra column beyond a table's index limit",
        "Returning N+1 HTTP headers on a paginated response",
        "Retrying a failed transaction N+1 times"
      ],
      correctOptionIndex: 0,
      difficulty: "Medium",
      topic: "Databases",
      explanation: "N+1 queries cause severe latency; solving them uses eager loading (JOINs / $lookup / IN batching)."
    },
    {
      statement: "Why should user passwords be hashed with adaptive algorithms like Argon2, scrypt, or bcrypt instead of SHA-256?",
      options: [
        "SHA-256 is reversible with a decryption key",
        "Adaptive password hashes include unique salts and tunable CPU/memory cost to slow down brute-force attacks",
        "SHA-256 cannot hash strings longer than 16 characters",
        "bcrypt automatically stores passwords in JWTs"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Authentication & Security",
      explanation: "Fast hashes like SHA-256 can be brute-forced at billions of guesses/sec on GPUs; salted slow KDFs resist offline cracking."
    },
    {
      statement: "In JWT authentication, what does verifying the signature guarantee?",
      options: [
        "The payload is encrypted and unreadable by the client",
        "The token was issued by a holder of the signing key and has not been tampered with",
        "The user's permissions in the database have not changed since issuance",
        "The token cannot be replayed if stolen"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Authentication & Security",
      explanation: "Standard JWS tokens are Base64URL-encoded (readable), and signature verification guarantees integrity and authenticity."
    },
    {
      statement: "Which caching pattern checks the cache first, queries the database on a miss, and then writes the result into the cache?",
      options: ["Write-behind", "Cache-aside (Lazy Loading)", "Read-never", "Two-phase commit"],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Caching & Performance",
      explanation: "Cache-aside keeps application code in control of reading cache first and populating it on misses."
    },
    {
      statement: "Why are idempotency keys important on payment or order-creation POST endpoints?",
      options: [
        "They compress large JSON request bodies",
        "They allow clients to safely retry timed-out requests without creating duplicate charges or records",
        "They bypass TLS certificate checks",
        "They automatically paginate responses"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "REST APIs",
      explanation: "If a network drop occurs after the server commits, retrying with the same idempotency key returns the original outcome safely."
    },
    {
      statement: "What is the main advantage of cursor-based pagination over offset-based pagination on rapidly changing datasets?",
      options: [
        "It lets users jump directly to page 500 instantly",
        "It avoids skipped or duplicated rows when new records are inserted and avoids slow deep OFFSET scans",
        "It removes the need for an ORDER BY clause",
        "It works only with NoSQL databases"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "System Design",
      explanation: "Cursor pagination anchors reads to an indexed sort value, staying fast and stable under concurrent inserts."
    },
    {
      statement: "How does a rate limiter protect a backend API?",
      options: [
        "By validating JSON schemas against TypeScript interfaces",
        "By capping request volume per client/IP/key within a time window to prevent abuse and resource exhaustion",
        "By encrypting database backups automatically",
        "By removing CORS headers from responses"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "System Design",
      explanation: "Rate limiting mitigates brute-force attacks, scraping spikes, and noisy-neighbor outages."
    },
    {
      statement: "Why should parameterized queries or prepared statements always be used with SQL databases?",
      options: [
        "They eliminate the need for primary keys",
        "They strictly separate SQL code structure from user-supplied data values, preventing SQL injection",
        "They automatically convert SQL into GraphQL",
        "They bypass transaction isolation levels"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Authentication & Security",
      explanation: "Parameterization ensures untrusted values are treated purely as literals and never interpreted as executable SQL syntax."
    }
  ],

  "Java Developer": [
    {
      statement: "In Java, what is the key difference between an interface (Java 8+) and an abstract class?",
      options: [
        "Interfaces cannot have any method implementations at all",
        "A class can implement multiple interfaces, whereas it can extend only one abstract class; abstract classes can also hold instance state and constructors",
        "Abstract classes cannot have abstract methods",
        "Interfaces can declare private constructors"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "OOP",
      explanation: "Java supports multiple interface implementation (with default/static methods since Java 8) but single class inheritance."
    },
    {
      statement: "What is the contract between equals() and hashCode() in Java?",
      options: [
        "If two objects have the same hashCode(), equals() must return true",
        "If a.equals(b) is true, then a.hashCode() must equal b.hashCode()",
        "hashCode() must return a unique value for every object in memory",
        "equals() is only called when hashCode() throws an exception"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Collections",
      explanation: "Equal objects must produce identical hash codes so HashMap/HashSet place and look them up in the same bucket."
    },
    {
      statement: "How does HashMap in Java 8+ handle severe hash collisions within a single bucket?",
      options: [
        "It drops duplicate hash entries automatically",
        "It converts the bucket's linked list into a balanced red-black tree once the bucket size exceeds the treeify threshold (8) and table capacity >= 64",
        "It immediately throws a ConcurrentModificationException",
        "It switches internally to an ArrayList"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Collections",
      explanation: "Treeifying crowded buckets improves worst-case lookup complexity from O(n) to O(log n)."
    },
    {
      statement: "What distinguishes a checked exception from an unchecked exception in Java?",
      options: [
        "Checked exceptions inherit from Error",
        "Checked exceptions must be either caught or declared in the method's throws clause at compile time",
        "Unchecked exceptions cannot be caught in a try-catch block",
        "Checked exceptions occur only in multithreaded code"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Exception Handling",
      explanation: "The Java compiler enforces handling or declaring checked exceptions (subclasses of Exception other than RuntimeException)."
    },
    {
      statement: "What does the volatile keyword guarantee for a field in Java multithreading?",
      options: [
        "Atomic compound operations like count++",
        "Visibility of writes across threads and prevention of instruction reordering around volatile reads/writes",
        "Mutual exclusion equivalent to synchronized blocks",
        "That the variable is stored on the thread stack instead of the heap"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Multithreading",
      explanation: "volatile guarantees happens-before memory visibility, not atomicity for read-modify-write operations."
    },
    {
      statement: "Why is ConcurrentHashMap preferred over Collections.synchronizedMap(new HashMap<>()) under high concurrency?",
      options: [
        "ConcurrentHashMap allows null keys and null values",
        "ConcurrentHashMap uses fine-grained bucket-level synchronization and lock-free reads instead of locking the entire map",
        "synchronizedMap does not support iteration",
        "ConcurrentHashMap stores entries on disk"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Multithreading",
      explanation: "Fine-grained CAS/bin locking allows high concurrent throughput without global map contention."
    },
    {
      statement: "In the JVM memory model, where are object instances allocated (barring escape-analysis optimizations) versus local primitive variables?",
      options: [
        "Objects on the Stack; local primitives on the Heap",
        "Objects on the Heap; local primitive variables in thread-local Stack frames",
        "Both strictly in Metaspace",
        "Both strictly in the Program Counter register"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "JVM",
      explanation: "Heap memory holds shared object instances managed by GC, while each thread's call stack stores method frames and local variables."
    },
    {
      statement: "In Java Streams (Java 8+), what is the difference between an intermediate operation like filter() and a terminal operation like collect()?",
      options: [
        "Intermediate operations execute immediately; terminal operations are lazy",
        "Intermediate operations are lazy and return a Stream; terminal operations trigger pipeline evaluation and produce a result or side effect",
        "Terminal operations can be chained infinitely",
        "filter() mutates the original source collection in place"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Java 8+ Features",
      explanation: "Streams build a lazy pipeline until a terminal operation consumes the elements."
    },
    {
      statement: "Why does Optional.orElseGet(supplier) often outperform Optional.orElse(value) when the fallback is expensive to compute?",
      options: [
        "orElseGet caches the result globally across JVM restarts",
        "orElse evaluates its argument eagerly even when the Optional is present, whereas orElseGet invokes the Supplier lazily only when empty",
        "orElse throws NullPointerException when the Optional is non-empty",
        "orElseGet runs on a background ForkJoinPool thread"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Java 8+ Features",
      explanation: "Because Java evaluates method arguments eagerly, orElse(createDefault()) always calls createDefault(), while orElseGet(() -> createDefault()) is lazy."
    },
    {
      statement: "What is the main advantage of try-with-resources in Java?",
      options: [
        "It retries failed I/O operations three times",
        "It guarantees AutoCloseable resources are closed deterministically even when exceptions are thrown",
        "It suppresses all checked exceptions automatically",
        "It replaces the JVM garbage collector"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Exception Handling",
      explanation: "try-with-resources automatically calls close() in reverse declaration order and preserves suppressed exceptions cleanly."
    }
  ],

  "Python Developer": [
    {
      statement: "Why is using a mutable default argument like `def add_item(item, bucket=[]):` a common Python bug?",
      options: [
        "Python raises a SyntaxError when lists are used as defaults",
        "Default argument objects are evaluated once at function definition time and shared across all subsequent calls",
        "Lists become immutable tuples inside function signatures",
        "It clears the list on every second call"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Python Fundamentals",
      explanation: "Because defaults are bound once when def runs, mutating bucket persists across calls; use None and initialize inside the function."
    },
    {
      statement: "What is the difference between `is` and `==` in Python?",
      options: [
        "`is` compares value equality while `==` compares memory identity",
        "`is` checks object identity (same object in memory), while `==` checks value equality via __eq__",
        "They are identical for all objects including strings and lists",
        "`is` can only be used with integers"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Python Fundamentals",
      explanation: "`is` checks whether two references point to the exact same object (id(a) == id(b)); `==` checks logical equality."
    },
    {
      statement: "What is the average time complexity of membership testing (`x in container`) for a Python set or dict compared to a list?",
      options: [
        "O(n) for set/dict, O(1) for list",
        "O(1) average for set/dict, O(n) for list",
        "O(log n) for both",
        "O(1) for both"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Data Structures",
      explanation: "Python sets and dicts are hash tables with O(1) average lookup, whereas lists require linear O(n) scans."
    },
    {
      statement: "What is the primary memory advantage of a Python generator expression `(x*x for x in range(10**7))` over a list comprehension?",
      options: [
        "Generators compress elements with gzip in RAM",
        "Generators yield items lazily one at a time without materializing the entire sequence in memory",
        "Generators run automatically across multiple CPU cores",
        "Generators support random index access in O(1)"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Data Structures",
      explanation: "Lazy iteration keeps memory footprint constant regardless of stream length."
    },
    {
      statement: "In Python OOP, what is the role of `@classmethod` compared to `@staticmethod`?",
      options: [
        "@classmethod receives the class (cls) as its first argument and can construct subclass instances; @staticmethod receives neither self nor cls",
        "@staticmethod automatically locks the class for thread safety",
        "@classmethod cannot be called on instances",
        "They are aliases for the exact same decorator"
      ],
      correctOptionIndex: 0,
      difficulty: "Medium",
      topic: "OOP",
      explanation: "Class methods receive cls, making them ideal for alternative constructors that respect inheritance."
    },
    {
      statement: "In a Python `try / except / else / finally` block, when does the `else` clause execute?",
      options: [
        "Only when an exception is caught",
        "Only when no exception was raised in the try block",
        "Always, even if return is called inside except",
        "Only when finally raises an exception"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Exception Handling",
      explanation: "The else block runs strictly if the try block completes without raising an exception, keeping try blocks minimal."
    },
    {
      statement: "How does a Python context manager (`with open(...) as f:`) ensure reliable resource cleanup?",
      options: [
        "It invokes __enter__ on entry and guarantees __exit__ runs when leaving the block, even if an exception occurs",
        "It forces garbage collection after every line",
        "It catches and ignores all exceptions silently",
        "It creates a subprocess for file I/O"
      ],
      correctOptionIndex: 0,
      difficulty: "Easy",
      topic: "Exception Handling",
      explanation: "The context manager protocol guarantees __exit__ executes regardless of normal completion or exceptions."
    },
    {
      statement: "What is the effect of the Global Interpreter Lock (GIL) in standard CPython?",
      options: [
        "It prevents Python programs from using async/await",
        "It allows only one thread to execute Python bytecode at a time per process, limiting CPU-bound multithreading",
        "It blocks all network and file I/O across threads",
        "It prevents multiprocessing from using multiple CPU cores"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Modules & Runtime",
      explanation: "In CPython, CPU-bound workloads benefit from multiprocessing or C extensions, while I/O-bound tasks still benefit from threads or asyncio."
    },
    {
      statement: "Why is `if __name__ == \"__main__\":` used in Python modules?",
      options: [
        "To declare a module's package namespace",
        "To ensure script entry-point code runs only when executed directly and not when imported by another module",
        "To enable strict type checking at runtime",
        "To improve import caching speed"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Modules & Runtime",
      explanation: "When imported, __name__ equals the module name rather than '__main__', preventing unintended side effects on import."
    },
    {
      statement: "Which standard Python library module provides immutable lightweight data holders and specialized containers like deque, Counter, and defaultdict?",
      options: ["itertools", "collections", "functools", "pathlib"],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Libraries",
      explanation: "The collections module provides deque, Counter, defaultdict, namedtuple, and OrderedDict."
    }
  ],

  "Machine Learning Engineer": [
    {
      statement: "What is the fundamental difference between supervised and unsupervised learning?",
      options: [
        "Supervised learning requires neural networks; unsupervised learning uses only linear models",
        "Supervised learning trains on labeled input-output pairs, whereas unsupervised learning discovers structure in unlabeled data",
        "Unsupervised learning never requires feature scaling",
        "Supervised learning cannot be used for regression"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Supervised vs Unsupervised",
      explanation: "Supervised tasks map inputs to known targets; unsupervised tasks find clusters, latent factors, or density structure without labels."
    },
    {
      statement: "When a model achieves 99% accuracy on training data but only 62% on validation data, what is the primary diagnosis?",
      options: ["Underfitting (high bias)", "Overfitting (high variance)", "Perfect generalization", "Vanishing gradient during inference"],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Model Evaluation",
      explanation: "A large generalization gap between strong training performance and weak validation performance indicates overfitting."
    },
    {
      statement: "Why is accuracy a misleading evaluation metric for a fraud detection dataset where only 0.5% of transactions are fraudulent?",
      options: [
        "Accuracy cannot be computed for binary classification",
        "A trivial model predicting 'not fraud' for every transaction achieves 99.5% accuracy while catching zero fraud",
        "Accuracy ignores true negatives",
        "Accuracy requires continuous target variables"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Model Evaluation",
      explanation: "Under severe class imbalance, precision, recall, F1, and PR-AUC are far more informative than raw accuracy."
    },
    {
      statement: "How does L1 (Lasso) regularization differ from L2 (Ridge) regularization in linear regression?",
      options: [
        "L1 penalizes the absolute values of weights and tends to produce sparse feature weights (zeros), while L2 shrinks weights smoothly toward zero",
        "L2 drops half of the training rows randomly",
        "L1 can only be applied to tree-based models",
        "L2 always increases model variance"
      ],
      correctOptionIndex: 0,
      difficulty: "Medium",
      topic: "Regression",
      explanation: "L1 regularization performs implicit feature selection by driving irrelevant coefficients to exact zero."
    },
    {
      statement: "Why must feature scalers (like StandardScaler) be fit exclusively on the training split and then applied via transform() to validation/test splits?",
      options: [
        "Fitting on test data is syntactically forbidden in scikit-learn",
        "Fitting on the full dataset leaks test distribution statistics (mean/variance) into training, inflating validation metrics",
        "StandardScaler only works on small arrays",
        "Test sets should never be scaled"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Feature Engineering",
      explanation: "Data leakage from test statistics produces overly optimistic offline evaluation that fails in production."
    },
    {
      statement: "In K-Means clustering, what does the 'elbow method' help estimate?",
      options: [
        "The optimal learning rate for gradient descent",
        "A reasonable number of clusters K where adding more clusters yields diminishing reduction in within-cluster sum of squares",
        "The regularization strength lambda",
        "The classification probability threshold"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Unsupervised Learning",
      explanation: "Plotting inertia vs K helps identify the point of diminishing returns for cluster compactness."
    },
    {
      statement: "What does a ROC-AUC score of 0.5 indicate for a binary classifier?",
      options: [
        "Perfect separation of positive and negative classes",
        "Ranking performance equivalent to random guessing",
        "50% precision at 100% recall",
        "Zero false positives"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Classification",
      explanation: "An AUC of 0.5 means the model ranks a random positive above a random negative only half the time."
    },
    {
      statement: "Why is one-hot encoding often preferred over integer label encoding for nominal categorical features in linear models?",
      options: [
        "Integer encoding reduces dimensionality too much",
        "Integer encoding introduces an artificial ordinal magnitude relationship (e.g., Red=0 < Blue=1 < Green=2) that misleads linear weights",
        "One-hot encoding eliminates missing values automatically",
        "Linear models cannot accept integers"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Feature Engineering",
      explanation: "Nominal categories have no natural order; arbitrary integers distort distances and linear slopes."
    },
    {
      statement: "How does a Random Forest primarily reduce variance compared to a single deep decision tree?",
      options: [
        "By training trees sequentially to correct prior residuals",
        "By bagging (bootstrap sampling) and random feature subsampling at each split, then averaging/voting across decorrelated trees",
        "By restricting every tree to depth 1",
        "By removing all categorical features"
      ],
      correctOptionIndex: 1,
      difficulty: "Medium",
      topic: "Classification",
      explanation: "Averaging multiple decorrelated trees cancels out individual tree variance."
    },
    {
      statement: "Which loss function is standard for binary logistic regression?",
      options: [
        "Mean Absolute Error (MAE)",
        "Binary Cross-Entropy (Log Loss)",
        "Huber Loss",
        "Cosine Embedding Loss"
      ],
      correctOptionIndex: 1,
      difficulty: "Easy",
      topic: "Regression & Classification",
      explanation: "Binary cross-entropy corresponds to maximum likelihood estimation for Bernoulli outcomes and is convex for logistic regression."
    }
  ]
};

// Build role-tailored banks for remaining supported roles by composing authentic domain questions
ROLE_QUIZ_BANKS["Full Stack Developer"] = [
  ...ROLE_QUIZ_BANKS["Frontend Developer"].slice(0, 5),
  ...ROLE_QUIZ_BANKS["Backend Developer"].slice(0, 5),
];

ROLE_QUIZ_BANKS["Software Engineer"] = [
  ROLE_QUIZ_BANKS["Backend Developer"][1],
  ROLE_QUIZ_BANKS["Backend Developer"][2],
  ROLE_QUIZ_BANKS["Backend Developer"][5],
  ROLE_QUIZ_BANKS["Backend Developer"][7],
  ROLE_QUIZ_BANKS["Backend Developer"][8],
  ROLE_QUIZ_BANKS["Backend Developer"][9],
  ROLE_QUIZ_BANKS["Java Developer"][1],
  ROLE_QUIZ_BANKS["Java Developer"][4],
  ROLE_QUIZ_BANKS["Python Developer"][2],
  ROLE_QUIZ_BANKS["Frontend Developer"][7],
];

ROLE_QUIZ_BANKS["Data Analyst"] = [
  {
    statement: "In SQL, what is the key difference between WHERE and HAVING?",
    options: [
      "WHERE filters rows before grouping; HAVING filters aggregated groups after GROUP BY",
      "HAVING can only be used with INNER JOIN",
      "WHERE is evaluated after SELECT aliases are computed",
      "HAVING removes duplicate rows like DISTINCT"
    ],
    correctOptionIndex: 0,
    difficulty: "Easy",
    topic: "SQL",
    explanation: "WHERE filters individual input rows; HAVING filters grouped results using aggregate functions like COUNT or SUM."
  },
  {
    statement: "What does a LEFT JOIN return when a row in the left table has no matching row in the right table?",
    options: [
      "The left row is omitted from results",
      "The left row is preserved with NULL values for the right table's columns",
      "SQL raises a foreign-key error",
      "It duplicates the previous matched row"
    ],
    correctOptionIndex: 1,
    difficulty: "Easy",
    topic: "SQL",
    explanation: "LEFT JOIN preserves all records from the left table and fills unmatched right-side columns with NULL."
  },
  {
    statement: "When analyzing a right-skewed income distribution with extreme outliers, which measure of central tendency is more robust?",
    options: ["Arithmetic Mean", "Median", "Range", "Variance"],
    correctOptionIndex: 1,
    difficulty: "Easy",
    topic: "Statistics",
    explanation: "The median resists distortion from extreme outliers, unlike the arithmetic mean."
  },
  {
    statement: "In SQL window functions, what differentiates RANK() from DENSE_RANK() when ties occur?",
    options: [
      "RANK() skips subsequent rank numbers after ties (1, 1, 3), whereas DENSE_RANK() leaves no gaps (1, 1, 2)",
      "DENSE_RANK() requires an explicit GROUP BY clause",
      "RANK() only works on numeric columns",
      "DENSE_RANK() assigns unique random numbers to ties"
    ],
    correctOptionIndex: 0,
    difficulty: "Medium",
    topic: "SQL",
    explanation: "RANK leaves gaps equal to tie count; DENSE_RANK increments consecutively without gaps."
  },
  {
    statement: "What does a p-value of 0.03 mean in an A/B test with significance level alpha = 0.05?",
    options: [
      "There is a 97% probability that the variant will double revenue",
      "Assuming the null hypothesis is true, observing a difference at least this extreme has a 3% probability, so we reject the null at alpha = 0.05",
      "3% of users converted in the control group",
      "The sample size is 3% too small"
    ],
    correctOptionIndex: 1,
    difficulty: "Medium",
    topic: "Statistics",
    explanation: "A p-value quantifies how extreme the observed test statistic is under the null hypothesis."
  },
  {
    statement: "Why is checking for duplicate primary keys before joining two tables critical in data analytics?",
    options: [
      "Duplicates slow down chart rendering in CSS",
      "Unintended many-to-many joins multiply rows and silently inflate SUM/COUNT metrics",
      "SQL automatically deletes duplicate keys on join",
      "Duplicates convert integers to strings"
    ],
    correctOptionIndex: 1,
    difficulty: "Easy",
    topic: "Data Cleaning",
    explanation: "Fan-out joins caused by duplicate keys silently distort revenue and volume aggregations."
  },
  {
    statement: "Which chart type is most appropriate for displaying a continuous metric trend over daily timestamps?",
    options: ["Pie chart", "Line chart", "Stacked 100% bar chart", "Word cloud"],
    correctOptionIndex: 1,
    difficulty: "Easy",
    topic: "Visualization",
    explanation: "Line charts make temporal slope, seasonality, and inflection points immediately legible."
  },
  {
    statement: "In pandas, what is the difference between `df.loc[]` and `df.iloc[]`?",
    options: [
      "loc selects by explicit index/column labels; iloc selects by integer positions",
      "iloc modifies DataFrames in place while loc copies them",
      "loc only works on numeric indices",
      "iloc supports SQL queries directly"
    ],
    correctOptionIndex: 0,
    difficulty: "Easy",
    topic: "Python & Pandas",
    explanation: "loc is label-based indexing; iloc is strictly 0-based integer positional indexing."
  },
  {
    statement: "What is Simpson's Paradox in business analytics?",
    options: [
      "A trend that appears in aggregated data reverses or disappears when the data is segmented by a confounding variable",
      "A database deadlock during concurrent writes",
      "An exponential increase in variance with sample size",
      "A chart distortion caused by logarithmic axes"
    ],
    correctOptionIndex: 0,
    difficulty: "Medium",
    topic: "Statistics",
    explanation: "Aggregating across unequal subgroup mixes can flip conversion or performance trends."
  },
  {
    statement: "Why should missing numeric values not blindly be replaced with 0 before calculating averages?",
    options: [
      "Zero is not a valid floating-point number",
      "Imputing missing entries as 0 artificially drags down the mean and distorts variance",
      "SQL ignores zeros in AVG()",
      "It turns the column into text"
    ],
    correctOptionIndex: 1,
    difficulty: "Easy",
    topic: "Data Cleaning",
    explanation: "Treating unknown values as zero biases aggregate metrics downward when 0 is not the true observation."
  }
];

ROLE_QUIZ_BANKS["AI Engineer"] = [
  {
    statement: "What is the primary purpose of Retrieval-Augmented Generation (RAG) in LLM applications?",
    options: [
      "To retrain model weights on every single user query",
      "To retrieve relevant external context at query time and ground the LLM response in up-to-date, domain-specific data",
      "To eliminate the need for system prompts",
      "To compress model parameters to 4-bit integers"
    ],
    correctOptionIndex: 1,
    difficulty: "Easy",
    topic: "RAG Architecture",
    explanation: "RAG injects relevant retrieved chunks into the prompt context, reducing hallucinations and enabling private/fresh knowledge."
  },
  {
    statement: "What does vector similarity search (e.g., cosine similarity on embeddings) capture that keyword search alone often misses?",
    options: [
      "Exact case-sensitive spelling matches only",
      "Semantic similarity between phrases that express related meanings using different words",
      "SQL foreign-key relationships",
      "File creation timestamps"
    ],
    correctOptionIndex: 1,
    difficulty: "Easy",
    topic: "Embeddings & Search",
    explanation: "Dense embeddings map semantically similar concepts near one another in vector space even without overlapping keywords."
  },
  {
    statement: "Why is hybrid search (combining BM25 lexical search with dense vector search) widely used in production RAG?",
    options: [
      "Vector search cannot store more than 100 documents",
      "Hybrid search pairs semantic recall from embeddings with exact matching for IDs, acronyms, error codes, and rare terms",
      "BM25 runs directly inside the LLM decoder",
      "Hybrid search eliminates chunking"
    ],
    correctOptionIndex: 1,
    difficulty: "Medium",
    topic: "Embeddings & Search",
    explanation: "Dense vectors can miss exact identifiers or rare jargon where lexical BM25 excels; combining both improves retrieval recall."
  },
  {
    statement: "What effect does lowering the sampling `temperature` (e.g., from 1.0 to 0.1) have on LLM outputs?",
    options: [
      "Makes outputs more deterministic and focused on highest-probability tokens",
      "Doubles the maximum context window length",
      "Forces the model to output valid SQL automatically",
      "Increases response randomness and lexical diversity"
    ],
    correctOptionIndex: 0,
    difficulty: "Easy",
    topic: "LLM Fundamentals",
    explanation: "Lower temperature sharpens the next-token probability distribution, reducing randomness for structured/factual tasks."
  },
  {
    statement: "Why is enforcing a structured JSON schema (or function-calling tool schema) important when integrating LLMs into application workflows?",
    options: [
      "It guarantees the model never needs authentication",
      "It ensures predictable, machine-parseable outputs and reduces brittle regex parsing failures",
      "It removes token limits on input prompts",
      "It eliminates API latency completely"
    ],
    correctOptionIndex: 1,
    difficulty: "Easy",
    topic: "Prompt & Tool Engineering",
    explanation: "Structured outputs align LLM responses with deterministic downstream parsers and validation schemas."
  },
  {
    statement: "What is a prompt injection attack in an AI application?",
    options: [
      "Sending too many concurrent requests to an API endpoint",
      "Untrusted user or retrieved content containing instructions that hijack the LLM to override system rules or exfiltrate data",
      "Using a system prompt longer than 500 tokens",
      "Running SQL queries inside Python"
    ],
    correctOptionIndex: 1,
    difficulty: "Medium",
    topic: "AI Security",
    explanation: "Prompt injection manipulates model behavior via untrusted text; defenses include least-privilege tools, strict validation, and separating data from instructions."
  },
  {
    statement: "Why is chunk overlap often configured when splitting long documents for RAG indexing?",
    options: [
      "To double database storage intentionally",
      "To avoid losing context when an important concept or sentence spans a chunk boundary",
      "To prevent cosine similarity from returning 1.0",
      "To speed up token counting"
    ],
    correctOptionIndex: 1,
    difficulty: "Easy",
    topic: "RAG Architecture",
    explanation: "Overlap preserves continuity across adjacent splits so key entities and explanations remain intact."
  },
  {
    statement: "In LLM evaluation, what does 'groundedness' (or faithfulness) measure?",
    options: [
      "How quickly the first token streams to the client",
      "Whether claims made in the generated answer are directly supported by the retrieved context rather than hallucinated",
      "The total number of words in the completion",
      "How polite the response tone sounds"
    ],
    correctOptionIndex: 1,
    difficulty: "Medium",
    topic: "Evaluation",
    explanation: "Groundedness evaluates factual adherence to the provided evidence context."
  },
  {
    statement: "When is fine-tuning an LLM generally more appropriate than RAG?",
    options: [
      "When you need real-time access to rapidly changing inventory prices",
      "When you need consistent specialized formatting, domain style, or compact task behavior across thousands of examples rather than injecting mutable facts",
      "Whenever you have fewer than 5 example documents",
      "When you want to avoid writing any evaluation tests"
    ],
    correctOptionIndex: 1,
    difficulty: "Medium",
    topic: "LLM Fundamentals",
    explanation: "RAG excels at dynamic knowledge retrieval, while fine-tuning adapts behavior, tone, or narrow task patterns."
  },
  {
    statement: "Why should deterministic business logic (like scoring answers or checking account balances) be handled in code rather than delegated to an LLM?",
    options: [
      "LLMs cannot read JSON",
      "Code provides 100% reproducible, auditable, zero-latency correctness without probabilistic drift",
      "LLMs charge extra for numbers",
      "Code requires fewer unit tests"
    ],
    correctOptionIndex: 1,
    difficulty: "Easy",
    topic: "AI Engineering",
    explanation: "Deterministic rules belong in reliable application code; reserve LLMs for synthesis, explanation, and unstructured reasoning."
  }
];

export const getCuratedQuizForRole = (roleName) => {
  const normalized = String(roleName || "").trim().toLowerCase();
  if (!normalized) return ROLE_QUIZ_BANKS["MERN Stack Developer"];

  // Exact match
  for (const key of Object.keys(ROLE_QUIZ_BANKS)) {
    if (key.toLowerCase() === normalized) {
      return ROLE_QUIZ_BANKS[key];
    }
  }

  // Keyword match
  if (normalized.includes("mern")) return ROLE_QUIZ_BANKS["MERN Stack Developer"];
  if (normalized.includes("front") || normalized.includes("react") || normalized.includes("ui"))
    return ROLE_QUIZ_BANKS["Frontend Developer"];
  if (normalized.includes("back") || normalized.includes("node") || normalized.includes("api"))
    return ROLE_QUIZ_BANKS["Backend Developer"];
  if (normalized.includes("full")) return ROLE_QUIZ_BANKS["Full Stack Developer"];
  if (normalized.includes("java") || normalized.includes("spring"))
    return ROLE_QUIZ_BANKS["Java Developer"];
  if (normalized.includes("python") || normalized.includes("django") || normalized.includes("fastapi"))
    return ROLE_QUIZ_BANKS["Python Developer"];
  if (normalized.includes("data analyst") || normalized.includes("analytics") || normalized.includes("bi"))
    return ROLE_QUIZ_BANKS["Data Analyst"];
  if (normalized.includes("machine learning") || normalized.includes("ml ") || normalized === "ml")
    return ROLE_QUIZ_BANKS["Machine Learning Engineer"];
  if (normalized.includes("ai") || normalized.includes("llm"))
    return ROLE_QUIZ_BANKS["AI Engineer"];

  return ROLE_QUIZ_BANKS["Software Engineer"];
};
