import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "String traversal",
    prompt: "How do you traverse a string efficiently, and why is indexing different from arrays?",
    summary:
      "Strings are ordered sequences of characters; traversal is O(n), and building a result with repeated concatenation can become O(n²).",
    analogy:
      "Reading a string is walking a queue of letters. Gluing a new letter to the front each time means rebuilding the whole queue.",
    explanation: [
      "Index access is O(1) in JavaScript for UTF-16 code units, but characters outside the basic plane take two units. Use for...of or Array.from when you need code points.",
      "Collect results in an array and join once. Repeated `result += char` inside a loop creates a new string each time in engines that do not optimise it away.",
    ],
    example: ex(
      "Traverse once, build once",
      `function countVowels(text) {
  const vowels = new Set("aeiouAEIOU");
  let count = 0;

  for (const char of text) {
    if (vowels.has(char)) count++;
  }
  return count;
}

function reverse(text) {
  const chars = [];
  for (const char of text) chars.push(char);
  chars.reverse();
  return chars.join("");     // one allocation at the end
}`,
      "O(n) traversal; join once instead of concatenating in the loop"
    ),
    scenarios: [
      sc(
        "Text analysis",
        "Count words, vowels or symbols in a document.",
        "One pass over code points is O(n); avoid regex per character."
      ),
      sc(
        "Sanitisation",
        "Remove control characters from user input.",
        "Build the cleaned string in an array to avoid repeated allocation."
      ),
      sc(
        "Unicode",
        "Emoji and non-Latin scripts are processed.",
        "Use code-point iteration; indexing by UTF-16 unit can split a character."
      ),
    ],
    keyPoints: [
      "Traversal is O(n)",
      "Collect into an array, join once",
      "UTF-16 indexing is not the same as characters",
    ],
    tip:
      "Mention the concatenation trap. Interviewers watch whether you know that string immutability changes complexity.",
  },
  {
    topic: "Character frequency",
    prompt: "How do you count character frequencies, and which structure fits which alphabet?",
    summary:
      "Use a fixed array for a small alphabet such as a–z and a Map for arbitrary Unicode; counting is O(n).",
    analogy:
      "A frequency table is a row of pigeonholes, one per letter. Only create a new hole when an unexpected letter appears.",
    explanation: [
      "For lowercase English, an array of 26 is faster and allocation-free. For mixed or Unicode text, a Map is safer.",
      "Frequency arrays are the basis for anagrams, permutation checks and many sliding-window problems.",
    ],
    example: ex(
      "Fixed alphabet vs general map",
      `function letterCounts(text) {
  const counts = new Array(26).fill(0);
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i) - 97;   // 'a'
    if (code >= 0 && code < 26) counts[code]++;
  }
  return counts;
}

function generalCounts(text) {
  const counts = new Map();
  for (const char of text) {
    counts.set(char, (counts.get(char) ?? 0) + 1);
  }
  return counts;
}`,
      "Array for a–z, Map for everything else"
    ),
    scenarios: [
      sc(
        "Anagram checks",
        "Two strings must contain the same letters.",
        "Compare frequency arrays after one pass over each string."
      ),
      sc(
        "Compression",
        "Runs of repeated characters are encoded.",
        "Count consecutive runs rather than global frequencies."
      ),
      sc(
        "Moderation",
        "Detect banned characters in input.",
        "A Set or fixed array answers presence in O(1)."
      ),
    ],
    keyPoints: [
      "Array for bounded alphabets, Map otherwise",
      "Counting is O(n)",
      "Character codes make array indexing cheap",
    ],
    tip:
      "Ask about the alphabet before choosing the structure. It is the fastest way to show practical judgement.",
  },
  {
    topic: "Anagrams",
    prompt: "How do you check whether two strings are anagrams?",
    summary:
      "Anagrams have identical character counts; compare frequency maps or sorted strings.",
    analogy:
      "Anagrams are the same set of letter tiles rearranged into a different word.",
    explanation: [
      "Counting is O(n) time with O(1) space for a fixed alphabet. Sorting is O(n log n) but simpler when n is small.",
      "For case-insensitive checks, normalise first. If the alphabet is large, a Map is safer than a 26-slot array.",
    ],
    example: ex(
      "Frequency comparison",
      `function isAnagram(a, b) {
  if (a.length !== b.length) return false;

  const counts = new Map();
  for (const char of a) counts.set(char, (counts.get(char) ?? 0) + 1);

  for (const char of b) {
    const remaining = counts.get(char);
    if (!remaining) return false;
    counts.set(char, remaining - 1);
  }
  return true;
}

isAnagram("listen", "silent"); // true`,
      "O(n) time with one map"
    ),
    scenarios: [
      sc(
        "Group anagrams",
        "A list of words must be grouped by letter multiset.",
        "Use the sorted word or a count signature as the map key."
      ),
      sc(
        "Spell games",
        "A player's letters must exactly match a target word.",
        "Frequency counting rejects extra or missing letters in one pass."
      ),
      sc(
        "Input normalisation",
        "Case and spaces should be ignored.",
        "Normalise before counting so the comparison is on the intended characters."
      ),
    ],
    keyPoints: [
      "Same counts means anagram",
      "O(n) counting beats O(n log n) sorting",
      "Normalise case and whitespace when required",
    ],
    tip:
      "Mention Unicode normalisation if the product accepts accented text. It is the difference between a demo and production code.",
  },
  {
    topic: "Palindromes",
    prompt: "How do you check a palindrome, and how do you find the longest palindromic substring?",
    summary:
      "A palindrome reads the same forwards and backwards; two pointers check in O(n), while expansion from each centre finds the longest in O(n²).",
    analogy:
      "A palindrome is a mirror. Check both sides move inward together.",
    explanation: [
      "For validation, compare characters from both ends, skipping non-alphanumerics if required. For the longest substring, expand around each of the 2n-1 centres.",
      "Manacher's algorithm finds the longest in O(n), but the centre expansion is the expected interview answer unless specifically asked.",
    ],
    example: ex(
      "Validate and expand",
      `function isPalindrome(text) {
  let left = 0, right = text.length - 1;
  while (left < right) {
    if (text[left] !== text[right]) return false;
    left++; right--;
  }
  return true;
}

function longestPalindrome(text) {
  let best = "";

  function expand(left, right) {
    while (left >= 0 && right < text.length && text[left] === text[right]) {
      left--; right++;
    }
    return text.slice(left + 1, right);
  }

  for (let i = 0; i < text.length; i++) {
    const odd = expand(i, i);
    const even = expand(i, i + 1);
    if (odd.length > best.length) best = odd;
    if (even.length > best.length) best = even;
  }
  return best;
}`,
      'longestPalindrome("babad") → "bab" or "aba"'
    ),
    scenarios: [
      sc(
        "Input validation",
        "A phrase must read the same both ways.",
        "Normalise case and punctuation, then use two pointers."
      ),
      sc(
        "DNA analysis",
        "Find palindromic sequences in a genome.",
        "Centre expansion finds maximal palindromes but is O(n²) per string."
      ),
      sc(
        "Undo symmetry",
        "A string edit adds one character to make a palindrome.",
        "Check from both ends and allow one mismatch."
      ),
    ],
    keyPoints: [
      "Two pointers validate in O(n)",
      "2n-1 centres cover odd and even palindromes",
      "Manacher gives O(n) when needed",
    ],
    tip:
      "Do not forget even-length palindromes. Expanding only from characters misses half the cases.",
    diagram: flow("Centre expansion", [
      ["Pick a centre", "One character for odd, a gap for even."],
      ["Expand outward", "Grow while characters match."],
      ["Record length", "Keep the longest found so far."],
      ["Move centre", "Repeat for all 2n-1 centres."],
    ]),
  },
  {
    topic: "Substrings and subsequences",
    prompt: "How do substrings and subsequences differ, and how does that change the algorithm?",
    summary:
      "A substring is contiguous; a subsequence preserves order but may skip characters, so it needs DP rather than sliding windows.",
    analogy:
      "A substring is a clip from a film; a subsequence is selected scenes that still appear in order.",
    explanation: [
      "Substring problems often use windows, prefix arrays or suffix automata. Subsequence problems use dynamic programming with states over two indices.",
      "Confusing the two leads to the wrong algorithm: longest common substring is DP with a reset, longest common subsequence is DP with a skip choice.",
    ],
    example: ex(
      "Contiguous vs skipping",
      `// longest common substring: contiguous
function longestCommonSubstring(a, b) {
  let best = 0;
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
        best = Math.max(best, dp[i][j]);
      }
    }
  }
  return best;
}

// longest common subsequence: skip allowed
function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
}`,
      "Substring resets on mismatch; subsequence takes the best skip"
    ),
    scenarios: [
      sc(
        "Diff tools",
        "Show what changed between two file versions.",
        "LCS on lines produces the unchanged skeleton."
      ),
      sc(
        "Search",
        "Find a pattern inside a document.",
        "Substring search uses KMP or built-in indexOf, not LCS."
      ),
      sc(
        "Bioinformatics",
        "Align two DNA strands with gaps.",
        "Subsequence alignment allows skips and uses DP."
      ),
    ],
    keyPoints: [
      "Substring = contiguous; subsequence = ordered with gaps",
      "Subsequence needs DP state over both strings",
      "Substring can often use windows or pattern matching",
    ],
    tip:
      "Repeat the definition back before coding. 'Substring' is used loosely in interviews and misreading it fails the solution.",
  },
  {
    topic: "String reversal",
    prompt: "How do you reverse a string or its words, and what are the edge cases?",
    summary:
      "Reverse characters with two pointers or the built-in reverse; reversing word order needs splitting, reversing the parts and joining.",
    analogy:
      "Reversing a sentence means flipping the order of words, not spelling each word backwards.",
    explanation: [
      "In JavaScript, strings are immutable, so reversal allocates a new string. For code points, spread the string first so surrogate pairs stay intact.",
      "For word reversal, split on whitespace, filter empties, reverse, and join. Decide whether extra spaces are preserved or collapsed.",
    ],
    example: ex(
      "Two reversal problems",
      `function reverseString(text) {
  return [...text].reverse().join("");
}

function reverseWords(sentence) {
  return sentence
    .trim()
    .split(/\\s+/)
    .reverse()
    .join(" ");
}

reverseString("hello");                 // "olleh"
reverseWords("  the sky is  blue ");    // "blue is sky the"`,
      'reverseWords collapses repeated spaces'
    ),
    scenarios: [
      sc(
        "Display formatting",
        "Show a name in last-first order.",
        "Split, reorder and join instead of reversing characters."
      ),
      sc(
        "Encoding",
        "A simple obfuscation reverses payload bytes.",
        "Reverse code points, not UTF-16 units, to avoid breaking emoji."
      ),
      sc(
        "Pagination",
        "Read the newest log lines first.",
        "Reverse the page after sorting, or query with descending order."
      ),
    ],
    keyPoints: [
      "Strings are immutable; reversal allocates",
      "Filter empty splits for word reversal",
      "Surrogate pairs need code-point awareness",
    ],
    tip:
      "Ask whether spaces matter. Most word-reversal bugs are whitespace, not logic.",
  },
  {
    topic: "Pattern matching",
    prompt: "What are the main approaches to substring pattern matching?",
    summary:
      "Naive matching is O(nm); KMP is O(n + m) with a prefix table; Rabin–Karp uses hashing for average O(n + m).",
    analogy:
      "Naive matching slides a stencil one step at a time. KMP remembers how much of the pattern already matched so it never rewinds the text.",
    explanation: [
      "For many practical cases the built-in indexOf is fast and well optimised. Know KMP for guarantees and Rabin–Karp for multi-pattern or streaming use.",
      "The hard part of KMP is the failure function: the longest proper prefix that is also a suffix at each position.",
    ],
    example: ex(
      "Naive search baseline",
      `function naiveSearch(text, pattern) {
  const results = [];
  if (pattern.length === 0) return results;

  for (let i = 0; i + pattern.length <= text.length; i++) {
    let j = 0;
    while (j < pattern.length && text[i + j] === pattern[j]) j++;
    if (j === pattern.length) results.push(i);
  }
  return results;
}

naiveSearch("abracadabra", "abra"); // [0, 7]`,
      "Worst case O(n × m); KMP improves it to O(n + m)"
    ),
    scenarios: [
      sc(
        "Text editors",
        "Find all occurrences of a search term.",
        "Use an optimised built-in or KMP if worst-case guarantees matter."
      ),
      sc(
        "Intrusion detection",
        "Scan network payloads for signatures.",
        "Multi-pattern algorithms such as Aho–Corasick beat repeated single searches."
      ),
      sc(
        "Plagiarism",
        "Match long passages across documents.",
        "Rabin–Karp hashing compares blocks without character-by-character scans."
      ),
    ],
    keyPoints: [
      "Naive O(nm), KMP O(n + m)",
      "KMP never rewinds the text",
      "Aho–Corasick handles many patterns at once",
    ],
    tip:
      "Explain what the failure table means before coding it. The table is the algorithm; the loop is bookkeeping.",
  },
  {
    topic: "Longest common prefix",
    prompt: "How do you find the longest common prefix across an array of strings?",
    summary:
      "Compare character by character across all strings, or sort and compare only the first and last strings.",
    analogy:
      "The common prefix is the shared street name before the addresses diverge.",
    explanation: [
      "Vertical scanning checks position by position and stops at the first mismatch: O(total characters) worst case. Sorting works because the first and last strings bound the prefix.",
      "Handle the empty array and empty string early. A trie is overkill unless prefix queries repeat.",
    ],
    example: ex(
      "Vertical scan",
      `function longestCommonPrefix(words) {
  if (words.length === 0) return "";

  for (let i = 0; i < words[0].length; i++) {
    const char = words[0][i];
    for (let j = 1; j < words.length; j++) {
      if (i >= words[j].length || words[j][i] !== char) {
        return words[0].slice(0, i);
      }
    }
  }
  return words[0];
}

longestCommonPrefix(["flower", "flow", "flight"]); // "fl"`,
      "O(total characters) with early exit"
    ),
    scenarios: [
      sc(
        "File paths",
        "Find the shared directory of a set of paths.",
        "A common prefix plus a boundary check gives the base folder."
      ),
      sc(
        "Autocomplete",
        "All suggestions share the typed prefix.",
        "The prefix is already known; use it to narrow results."
      ),
      sc(
        "Version tags",
        "Group releases by their common version prefix.",
        "Sorting and comparing endpoints is simpler than scanning every string."
      ),
    ],
    keyPoints: [
      "Vertical scan stops at first mismatch",
      "Sorting lets you compare only two strings",
      "Handle empty input first",
    ],
    tip:
      "Mention the sorting variant as an optimisation. It is short and shows you can trade work for simplicity.",
  },
  {
    topic: "Longest substring without repeating characters",
    prompt: "How do you find the longest substring with all distinct characters?",
    summary:
      "Use a sliding window with the last seen index of each character; move the left edge past a repeat, giving O(n).",
    analogy:
      "A window slides along the text. When a duplicate enters, jump the left edge just past the previous copy.",
    explanation: [
      "Maintain a map from character to its latest index. When a character repeats inside the current window, move left to lastIndex + 1.",
      "The jump is what makes it O(n) rather than O(n²). Naively shrinking one step at a time can revisit characters.",
    ],
    example: ex(
      "Window with last-seen positions",
      `function longestUniqueSubstring(text) {
  const lastSeen = new Map();
  let left = 0;
  let best = 0;

  for (let right = 0; right < text.length; right++) {
    const char = text[right];
    if (lastSeen.has(char) && lastSeen.get(char) >= left) {
      left = lastSeen.get(char) + 1;
    }
    lastSeen.set(char, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}

longestUniqueSubstring("abcabcbb"); // 3 ("abc")`,
      "Each index enters and leaves the window at most once"
    ),
    scenarios: [
      sc(
        "Rate limiting",
        "Find the longest gap between repeated actions.",
        "A window with last-seen indices tracks recent activity."
      ),
      sc(
        "Data validation",
        "Detect a sequence with duplicates in a window.",
        "The same technique answers window-duplicate queries."
      ),
      sc(
        "Streaming",
        "Maintain a distinct-character buffer.",
        "Store positions, not just counts, so the window can jump."
      ),
    ],
    keyPoints: [
      "Map character to last index",
      "Jump left past the previous occurrence",
      "O(n) because each index is processed once",
    ],
    tip:
      "Check the `lastSeen >= left` guard. Without it, an old occurrence outside the window moves the boundary backwards.",
  },
  {
    topic: "String compression",
    prompt: "How do you compress runs of characters, and when is compression not worth it?",
    summary:
      "Run-length encoding replaces repeated characters with the character and count; it only helps when runs are longer than one.",
    analogy:
      "Instead of writing aaaaa, write a5. If every letter appears once, the label is longer than the text.",
    explanation: [
      "Walk the string, count consecutive equal characters, and emit character + count. Handle counts of 1 explicitly if the format expects them.",
      "Compression can expand random data, so compare the compressed length and return the original when it is shorter.",
    ],
    example: ex(
      "Run-length encoding with a guard",
      `function compress(text) {
  let out = "";
  let i = 0;

  while (i < text.length) {
    let j = i;
    while (j < text.length && text[j] === text[i]) j++;
    const run = j - i;
    out += text[i] + (run > 1 ? run : "");
    i = j;
  }

  return out.length < text.length ? out : text;
}

compress("aabcccccaaa"); // "a2bc5a3"
compress("abcdef");      // "abcdef" (no gain)`,
      "Return the original when compression would expand"
    ),
    scenarios: [
      sc(
        "Log storage",
        "Heartbeat logs repeat the same status thousands of times.",
        "Run-length encoding compresses long uniform runs cheaply."
      ),
      sc(
        "Image formats",
        "Screenshots contain large flat regions.",
        "RLE is simple but PNG filters usually compress better."
      ),
      sc(
        "Wire protocols",
        "Sending text over a constrained link.",
        "Measure the result; random payloads grow under RLE."
      ),
    ],
    keyPoints: [
      "Count consecutive runs, not global frequencies",
      "Compare compressed size before returning",
      "Runs of length 1 decide the output format",
    ],
    tip:
      "Ask whether the output must be decodable. Lossy shortcuts such as dropping the count for 1 change the format.",
  },
  {
    topic: "KMP algorithm",
    prompt: "How does KMP achieve O(n + m) pattern matching, and what is the prefix table?",
    summary:
      "KMP precomputes the longest prefix that is also a suffix for each pattern position, so a mismatch shifts the pattern without rescanning text.",
    analogy:
      "If you trip while walking, you step back to the last point that still matched the path — not all the way to the start.",
    explanation: [
      "The LPS (longest proper prefix which is a suffix) table tells how far the pattern can shift after a mismatch. The text pointer never moves backwards.",
      "Build the table in O(m) with a two-pointer loop. Then scan the text once, falling back through the table on mismatch.",
    ],
    example: ex(
      "Prefix table and search",
      `function buildLps(pattern) {
  const lps = new Array(pattern.length).fill(0);
  let len = 0;

  for (let i = 1; i < pattern.length; ) {
    if (pattern[i] === pattern[len]) {
      lps[i++] = ++len;
    } else if (len > 0) {
      len = lps[len - 1];
    } else {
      lps[i++] = 0;
    }
  }
  return lps;
}

function kmpSearch(text, pattern) {
  if (!pattern) return [];
  const lps = buildLps(pattern);
  const matches = [];
  let i = 0, j = 0;

  while (i < text.length) {
    if (text[i] === pattern[j]) {
      i++; j++;
      if (j === pattern.length) {
        matches.push(i - j);
        j = lps[j - 1];
      }
    } else if (j > 0) {
      j = lps[j - 1];
    } else {
      i++;
    }
  }
  return matches;
}

kmpSearch("abxabcabcaby", "abcaby"); // [6]`,
      "Text index only moves forward: O(n + m)"
    ),
    scenarios: [
      sc(
        "Search in large files",
        "Find a signature across gigabytes of text.",
        "KMP avoids rescanning text and keeps memory proportional to the pattern."
      ),
      sc(
        "DNA matching",
        "Locate a short sequence inside a long strand.",
        "The prefix table encodes useful overlaps for repeated patterns."
      ),
      sc(
        "Streaming input",
        "The text arrives in chunks.",
        "KMP can resume after each chunk because it only needs the pattern state."
      ),
    ],
    keyPoints: [
      "LPS = longest proper prefix that is also a suffix",
      "Text pointer never rewinds",
      "Preprocessing O(m), search O(n)",
    ],
    tip:
      "Walk through one mismatch using the table. If you can explain the fallback, you know KMP.",
    diagram: flow("KMP on a mismatch", [
      ["Match characters", "Advance both text and pattern pointers."],
      ["Mismatch at j", "Fall back to lps[j-1], not to zero."],
      ["Keep text index", "The text pointer stays where it was."],
      ["Resume matching", "Reuse the known prefix overlap."],
      ["Full match", "Record the start and fall back again."],
    ]),
  },
  {
    topic: "Rabin-Karp algorithm",
    prompt: "How does Rabin–Karp use hashing for substring search, and what is the collision strategy?",
    summary:
      "Rabin–Karp hashes each window and compares hashes, then verifies characters only when hashes match, giving average O(n + m).",
    analogy:
      "Instead of comparing every page word by word, compare a fingerprint first and inspect only when fingerprints match.",
    explanation: [
      "Use a rolling hash so the next window is computed from the previous one in O(1). Modular arithmetic keeps the hash bounded.",
      "Hash collisions cause false positives, so always verify a matching window. A deterministic two-hash scheme reduces the risk further.",
    ],
    example: ex(
      "Rolling hash search",
      `function rabinKarp(text, pattern) {
  const base = 256;
  const mod = 1_000_000_007;
  const m = pattern.length;
  const n = text.length;
  if (m === 0 || m > n) return [];

  let patternHash = 0;
  let windowHash = 0;
  let highest = 1;                 // base^(m-1) % mod

  for (let i = 0; i < m - 1; i++) highest = (highest * base) % mod;
  for (let i = 0; i < m; i++) {
    patternHash = (patternHash * base + pattern.charCodeAt(i)) % mod;
    windowHash = (windowHash * base + text.charCodeAt(i)) % mod;
  }

  const matches = [];
  for (let i = 0; i <= n - m; i++) {
    if (windowHash === patternHash &&
        text.slice(i, i + m) === pattern) {
      matches.push(i);
    }
    if (i < n - m) {
      windowHash = (windowHash - text.charCodeAt(i) * highest) % mod;
      windowHash = (windowHash * base + text.charCodeAt(i + m)) % mod;
      if (windowHash < 0) windowHash += mod;
    }
  }
  return matches;
}`,
      "Average O(n + m); worst case O(nm) with collisions"
    ),
    scenarios: [
      sc(
        "Plagiarism detection",
        "Compare long documents for shared passages.",
        "Hash k-grams and match window hashes before full comparison."
      ),
      sc(
        "Deduplication",
        "Detect repeated blocks in a backup stream.",
        "Rolling hashes identify candidate blocks cheaply."
      ),
      sc(
        "Multi-pattern search",
        "Search for several patterns at once.",
        "Hash each pattern and compare against each window hash."
      ),
    ],
    keyPoints: [
      "Rolling hash updates in O(1)",
      "Verify collisions with a real comparison",
      "Worst case degrades to O(nm)",
    ],
    tip:
      "Say 'verify on hash match' before being asked. It is the difference between knowing the algorithm and trusting it blindly.",
  },
  {
    topic: "Z algorithm",
    prompt: "What does the Z array store, and how is it used for pattern matching?",
    summary:
      "Z[i] is the length of the longest substring starting at i that matches a prefix; concatenating pattern + separator + text turns matches into Z values.",
    analogy:
      "The Z array measures how much of the beginning of the string reappears at each later position.",
    explanation: [
      "Compute the Z array in O(n) using a window [l, r] of the rightmost known match. Matching positions are then Z[i] === pattern.length.",
      "The separator must not appear in either string. A unique character or a sentinel works.",
    ],
    example: ex(
      "Z array construction",
      `function zArray(s) {
  const z = new Array(s.length).fill(0);
  let l = 0, r = 0;

  for (let i = 1; i < s.length; i++) {
    if (i < r) z[i] = Math.min(r - i, z[i - l]);

    while (i + z[i] < s.length && s[z[i]] === s[i + z[i]]) {
      z[i]++;
    }

    if (i + z[i] > r) {
      l = i;
      r = i + z[i];
    }
  }
  return z;
}

function search(text, pattern) {
  const combined = pattern + "$" + text;
  const z = zArray(combined);
  const matches = [];

  for (let i = 0; i < z.length; i++) {
    if (z[i] === pattern.length) matches.push(i - pattern.length - 1);
  }
  return matches;
}`,
      "O(n + m) time using the Z window"
    ),
    scenarios: [
      sc(
        "Pattern matching",
        "Find all occurrences with a linear guarantee.",
        "Z is simpler to reason about than KMP once the window is understood."
      ),
      sc(
        "String periodicity",
        "Detect the smallest repeating period.",
        "A Z value at the period offset reveals repetition."
      ),
      sc(
        "Prefix queries",
        "Find the longest prefix matching a suffix.",
        "The Z array answers prefix-match lengths directly."
      ),
    ],
    keyPoints: [
      "Z[i] = LCP of s and s[i..]",
      "The [l, r] window keeps it O(n)",
      "Separator must be unique",
    ],
    tip:
      "Compare Z with KMP: both are linear, but Z is often easier to implement correctly under pressure.",
  },
];

export default lessons;
