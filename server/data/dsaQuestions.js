/**
 * Curated DSA Question Bank for InterviewIQ
 * - 12 problems across 12 distinct DSA topics (4 Easy, 4 Easy-Medium, 4 Medium)
 * - Each question contains exactly 4 test cases (2 sample + 2 hidden)
 * - Multi-language starter code + isolated server-side execution harnesses (JS, Python, Java, C++)
 */

export const DSA_QUESTIONS = [
  // ===================== EASY (Question 1 Pool) =====================
  {
    slug: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    topic: "HashMaps",
    description:
      "Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target. You may assume that each input has exactly one solution, and you may not use the same element twice. Return the answer in ascending index order.",
    inputFormat:
      "An integer array nums and an integer target.",
    outputFormat:
      "An array of two integers [i, j] representing the 0-based indices with i < j.",
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9",
      "Exactly one valid answer exists."
    ],
    examples: [
      {
        input: "nums = [2, 7, 11, 15], target = 9",
        output: "[0,1]",
        explanation: "nums[0] + nums[1] = 2 + 7 = 9, so return [0, 1]."
      },
      {
        input: "nums = [3, 2, 4], target = 6",
        output: "[1,2]",
        explanation: "nums[1] + nums[2] = 2 + 4 = 6, so return [1, 2]."
      }
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {\n  // Write your solution here\n  return [];\n}\n`,
      python: `def two_sum(nums, target):\n    # Write your solution here\n    return []\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}\n`,
      cpp: `#include <vector>\n#include <unordered_map>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your solution here\n        return {};\n    }\n};\n`
    },
    harness: {
      javascript: `{{USER_CODE}}\nconst fs = require("fs");\nconst lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);\nconst nums = JSON.parse(lines[0]);\nconst target = Number(lines[1]);\nconst res = twoSum(nums, target);\nconsole.log(JSON.stringify(res));`,
      python: `import sys, json\n{{USER_CODE}}\nlines = sys.stdin.read().strip().splitlines()\nnums = json.loads(lines[0])\ntarget = int(lines[1])\nres = two_sum(nums, target)\nprint(json.dumps(res, separators=(",", ":")))`,
      java: `{{USER_CODE}}\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner sc = new Scanner(System.in);\n        String arrLine = sc.nextLine().trim();\n        int target = Integer.parseInt(sc.nextLine().trim());\n        String inner = arrLine.substring(1, arrLine.length() - 1).trim();\n        int[] nums = inner.isEmpty() ? new int[0] : Arrays.stream(inner.split(",")).map(String::trim).mapToInt(Integer::parseInt).toArray();\n        int[] res = new Solution().twoSum(nums, target);\n        StringBuilder sb = new StringBuilder("[");\n        for (int i = 0; i < res.length; i++) {\n            if (i > 0) sb.append(",");\n            sb.append(res[i]);\n        }\n        sb.append("]");\n        System.out.println(sb.toString());\n    }\n}`,
      cpp: `#include <iostream>\n#include <sstream>\n#include <string>\n{{USER_CODE}}\nint main() {\n    string line;\n    getline(cin, line);\n    int target;\n    cin >> target;\n    vector<int> nums;\n    string inner = line.substr(1, line.size() - 2);\n    stringstream ss(inner);\n    string item;\n    while (getline(ss, item, ',')) {\n        if (!item.empty()) nums.push_back(stoi(item));\n    }\n    Solution sol;\n    vector<int> res = sol.twoSum(nums, target);\n    cout << "[";\n    for (size_t i = 0; i < res.size(); ++i) {\n        if (i) cout << ",";\n        cout << res[i];\n    }\n    cout << "]" << endl;\n    return 0;\n}`
    },
    testCases: [
      { id: 1, displayInput: "nums = [2,7,11,15], target = 9", stdin: "[2,7,11,15]\n9", expectedOutput: "[0,1]", isHidden: false },
      { id: 2, displayInput: "nums = [3,2,4], target = 6", stdin: "[3,2,4]\n6", expectedOutput: "[1,2]", isHidden: false },
      { id: 3, displayInput: "nums = [3,3], target = 6", stdin: "[3,3]\n6", expectedOutput: "[0,1]", isHidden: true },
      { id: 4, displayInput: "nums = [-3,4,3,90], target = 0", stdin: "[-3,4,3,90]\n0", expectedOutput: "[0,2]", isHidden: true }
    ]
  },

  {
    slug: "best-time-to-buy-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    topic: "Arrays",
    description:
      "You are given an array prices where prices[i] is the price of a given stock on the ith day. You want to maximize your profit by choosing a single day to buy one stock and choosing a different future day to sell that stock. Return the maximum profit you can achieve. If no profit is possible, return 0.",
    inputFormat: "An integer array prices.",
    outputFormat: "A single integer representing the maximum achievable profit.",
    constraints: [
      "1 <= prices.length <= 10^5",
      "0 <= prices[i] <= 10^4"
    ],
    examples: [
      {
        input: "prices = [7, 1, 5, 3, 6, 4]",
        output: "5",
        explanation: "Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6 - 1 = 5."
      },
      {
        input: "prices = [7, 6, 4, 3, 1]",
        output: "0",
        explanation: "Prices strictly decline, so no profitable transaction can be made."
      }
    ],
    starterCode: {
      javascript: `function maxProfit(prices) {\n  // Write your solution here\n  return 0;\n}\n`,
      python: `def max_profit(prices):\n    # Write your solution here\n    return 0\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int maxProfit(int[] prices) {\n        // Write your solution here\n        return 0;\n    }\n}\n`,
      cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\n\nclass Solution {\npublic:\n    int maxProfit(vector<int>& prices) {\n        // Write your solution here\n        return 0;\n    }\n};\n`
    },
    harness: {
      javascript: `{{USER_CODE}}\nconst fs = require("fs");\nconst prices = JSON.parse(fs.readFileSync(0, "utf8").trim());\nconsole.log(String(maxProfit(prices)));`,
      python: `import sys, json\n{{USER_CODE}}\nprices = json.loads(sys.stdin.read().strip())\nprint(max_profit(prices))`,
      java: `{{USER_CODE}}\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.nextLine().trim();\n        String inner = line.substring(1, line.length() - 1).trim();\n        int[] prices = inner.isEmpty() ? new int[0] : Arrays.stream(inner.split(",")).map(String::trim).mapToInt(Integer::parseInt).toArray();\n        System.out.println(new Solution().maxProfit(prices));\n    }\n}`,
      cpp: `#include <iostream>\n#include <sstream>\n#include <string>\n{{USER_CODE}}\nint main() {\n    string line;\n    getline(cin, line);\n    vector<int> prices;\n    string inner = line.substr(1, line.size() - 2);\n    stringstream ss(inner);\n    string item;\n    while (getline(ss, item, ',')) {\n        if (!item.empty()) prices.push_back(stoi(item));\n    }\n    cout << Solution().maxProfit(prices) << endl;\n    return 0;\n}`
    },
    testCases: [
      { id: 1, displayInput: "prices = [7,1,5,3,6,4]", stdin: "[7,1,5,3,6,4]", expectedOutput: "5", isHidden: false },
      { id: 2, displayInput: "prices = [7,6,4,3,1]", stdin: "[7,6,4,3,1]", expectedOutput: "0", isHidden: false },
      { id: 3, displayInput: "prices = [2,4,1,7]", stdin: "[2,4,1,7]", expectedOutput: "6", isHidden: true },
      { id: 4, displayInput: "prices = [5]", stdin: "[5]", expectedOutput: "0", isHidden: true }
    ]
  },

  {
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    topic: "Stack and Queue",
    description:
      "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. An input string is valid if open brackets are closed by the same type of brackets, in the correct order, and every close bracket has a corresponding open bracket.",
    inputFormat: "A string s consisting solely of bracket characters.",
    outputFormat: "Boolean true if valid, otherwise false.",
    constraints: [
      "1 <= s.length <= 10^4",
      "s consists only of '()[]{}'."
    ],
    examples: [
      {
        input: 's = "()[]{}"',
        output: "true",
        explanation: "Every opening bracket is matched and closed in order."
      },
      {
        input: 's = "(]"',
        output: "false",
        explanation: "The '(' bracket is closed by ']', which is mismatched."
      }
    ],
    starterCode: {
      javascript: `function isValid(s) {\n  // Write your solution here\n  return false;\n}\n`,
      python: `def is_valid(s):\n    # Write your solution here\n    return False\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public boolean isValid(String s) {\n        // Write your solution here\n        return false;\n    }\n}\n`,
      cpp: `#include <string>\n#include <stack>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool isValid(string s) {\n        // Write your solution here\n        return false;\n    }\n};\n`
    },
    harness: {
      javascript: `{{USER_CODE}}\nconst fs = require("fs");\nconst s = fs.readFileSync(0, "utf8").trim();\nconsole.log(isValid(s) ? "true" : "false");`,
      python: `import sys\n{{USER_CODE}}\ns = sys.stdin.read().strip()\nprint("true" if is_valid(s) else "false")`,
      java: `{{USER_CODE}}\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.hasNextLine() ? sc.nextLine().trim() : "";\n        System.out.println(new Solution().isValid(s) ? "true" : "false");\n    }\n}`,
      cpp: `#include <iostream>\n{{USER_CODE}}\nint main() {\n    string s;\n    getline(cin, s);\n    cout << (Solution().isValid(s) ? "true" : "false") << endl;\n    return 0;\n}`
    },
    testCases: [
      { id: 1, displayInput: 's = "()[]{}"', stdin: "()[]{}", expectedOutput: "true", isHidden: false },
      { id: 2, displayInput: 's = "(]"', stdin: "(]", expectedOutput: "false", isHidden: false },
      { id: 3, displayInput: 's = "({[]})"', stdin: "({[]})", expectedOutput: "true", isHidden: true },
      { id: 4, displayInput: 's = "([)]"', stdin: "([)]", expectedOutput: "false", isHidden: true }
    ]
  },

  {
    slug: "valid-anagram",
    title: "Valid Anagram",
    difficulty: "Easy",
    topic: "Strings",
    description:
      "Given two strings s and t, return true if t is an anagram of s, and false otherwise. An anagram is formed by rearranging all the characters of a string using each original character exactly once.",
    inputFormat: "Two lowercase strings s and t.",
    outputFormat: "Boolean true if t is an anagram of s, otherwise false.",
    constraints: [
      "1 <= s.length, t.length <= 5 * 10^4",
      "s and t consist of lowercase English letters."
    ],
    examples: [
      {
        input: 's = "anagram", t = "nagaram"',
        output: "true",
        explanation: "Both strings have identical character frequencies."
      },
      {
        input: 's = "rat", t = "car"',
        output: "false",
        explanation: "Character 't' is missing in 'car' and 'c' is missing in 'rat'."
      }
    ],
    starterCode: {
      javascript: `function isAnagram(s, t) {\n  // Write your solution here\n  return false;\n}\n`,
      python: `def is_anagram(s, t):\n    # Write your solution here\n    return False\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public boolean isAnagram(String s, String t) {\n        // Write your solution here\n        return false;\n    }\n}\n`,
      cpp: `#include <string>\n#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool isAnagram(string s, string t) {\n        // Write your solution here\n        return false;\n    }\n};\n`
    },
    harness: {
      javascript: `{{USER_CODE}}\nconst fs = require("fs");\nconst [s, t] = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);\nconsole.log(isAnagram(s, t) ? "true" : "false");`,
      python: `import sys\n{{USER_CODE}}\nlines = sys.stdin.read().strip().splitlines()\nprint("true" if is_anagram(lines[0], lines[1]) else "false")`,
      java: `{{USER_CODE}}\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine().trim();\n        String t = sc.nextLine().trim();\n        System.out.println(new Solution().isAnagram(s, t) ? "true" : "false");\n    }\n}`,
      cpp: `#include <iostream>\n{{USER_CODE}}\nint main() {\n    string s, t;\n    getline(cin, s);\n    getline(cin, t);\n    cout << (Solution().isAnagram(s, t) ? "true" : "false") << endl;\n    return 0;\n}`
    },
    testCases: [
      { id: 1, displayInput: 's = "anagram", t = "nagaram"', stdin: "anagram\nnagaram", expectedOutput: "true", isHidden: false },
      { id: 2, displayInput: 's = "rat", t = "car"', stdin: "rat\ncar", expectedOutput: "false", isHidden: false },
      { id: 3, displayInput: 's = "listen", t = "silent"', stdin: "listen\nsilent", expectedOutput: "true", isHidden: true },
      { id: 4, displayInput: 's = "aacc", t = "ccac"', stdin: "aacc\nccac", expectedOutput: "false", isHidden: true }
    ]
  },

  // ===================== EASY-MEDIUM (Question 2 Pool) =====================
  {
    slug: "container-with-most-water",
    title: "Container With Most Water",
    difficulty: "Easy-Medium",
    topic: "Two Pointers",
    description:
      "You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]). Find two lines that together with the x-axis form a container that holds the most water. Return the maximum amount of water a container can store.",
    inputFormat: "An integer array height representing vertical line heights.",
    outputFormat: "An integer representing the maximum water area.",
    constraints: [
      "2 <= height.length <= 10^5",
      "0 <= height[i] <= 10^4"
    ],
    examples: [
      {
        input: "height = [1, 8, 6, 2, 5, 4, 8, 3, 7]",
        output: "49",
        explanation: "Lines at index 1 (height 8) and index 8 (height 7) span width 7: min(8,7) * 7 = 49."
      },
      {
        input: "height = [1, 1]",
        output: "1",
        explanation: "Only two lines exist with min height 1 and width 1."
      }
    ],
    starterCode: {
      javascript: `function maxArea(height) {\n  // Write your solution here\n  return 0;\n}\n`,
      python: `def max_area(height):\n    # Write your solution here\n    return 0\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int maxArea(int[] height) {\n        // Write your solution here\n        return 0;\n    }\n}\n`,
      cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\n\nclass Solution {\npublic:\n    int maxArea(vector<int>& height) {\n        // Write your solution here\n        return 0;\n    }\n};\n`
    },
    harness: {
      javascript: `{{USER_CODE}}\nconst fs = require("fs");\nconst h = JSON.parse(fs.readFileSync(0, "utf8").trim());\nconsole.log(String(maxArea(h)));`,
      python: `import sys, json\n{{USER_CODE}}\nh = json.loads(sys.stdin.read().strip())\nprint(max_area(h))`,
      java: `{{USER_CODE}}\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.nextLine().trim();\n        String inner = line.substring(1, line.length() - 1).trim();\n        int[] h = Arrays.stream(inner.split(",")).map(String::trim).mapToInt(Integer::parseInt).toArray();\n        System.out.println(new Solution().maxArea(h));\n    }\n}`,
      cpp: `#include <iostream>\n#include <sstream>\n#include <string>\n{{USER_CODE}}\nint main() {\n    string line; getline(cin, line);\n    vector<int> h;\n    stringstream ss(line.substr(1, line.size() - 2));\n    string item;\n    while (getline(ss, item, ',')) if (!item.empty()) h.push_back(stoi(item));\n    cout << Solution().maxArea(h) << endl;\n    return 0;\n}`
    },
    testCases: [
      { id: 1, displayInput: "height = [1,8,6,2,5,4,8,3,7]", stdin: "[1,8,6,2,5,4,8,3,7]", expectedOutput: "49", isHidden: false },
      { id: 2, displayInput: "height = [1,1]", stdin: "[1,1]", expectedOutput: "1", isHidden: false },
      { id: 3, displayInput: "height = [4,3,2,1,4]", stdin: "[4,3,2,1,4]", expectedOutput: "16", isHidden: true },
      { id: 4, displayInput: "height = [1,2,1]", stdin: "[1,2,1]", expectedOutput: "2", isHidden: true }
    ]
  },

  {
    slug: "search-in-rotated-sorted-array",
    title: "Search in Rotated Sorted Array",
    difficulty: "Easy-Medium",
    topic: "Binary Search",
    description:
      "Given an integer array nums sorted in ascending order (with distinct values) that has been rotated at an unknown pivot index, and an integer target, return the index of target if it is in nums, or -1 if it is not. Aim for O(log n) time complexity.",
    inputFormat: "A rotated sorted integer array nums and an integer target.",
    outputFormat: "An integer index of target, or -1 if absent.",
    constraints: [
      "1 <= nums.length <= 5000",
      "-10^4 <= nums[i] <= 10^4",
      "All values of nums are unique."
    ],
    examples: [
      {
        input: "nums = [4, 5, 6, 7, 0, 1, 2], target = 0",
        output: "4",
        explanation: "0 is located at index 4."
      },
      {
        input: "nums = [4, 5, 6, 7, 0, 1, 2], target = 3",
        output: "-1",
        explanation: "3 does not exist in nums."
      }
    ],
    starterCode: {
      javascript: `function search(nums, target) {\n  // Write your solution here\n  return -1;\n}\n`,
      python: `def search(nums, target):\n    # Write your solution here\n    return -1\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int search(int[] nums, int target) {\n        // Write your solution here\n        return -1;\n    }\n}\n`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        // Write your solution here\n        return -1;\n    }\n};\n`
    },
    harness: {
      javascript: `{{USER_CODE}}\nconst fs = require("fs");\nconst lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);\nconsole.log(String(search(JSON.parse(lines[0]), Number(lines[1]))));`,
      python: `import sys, json\n{{USER_CODE}}\nlines = sys.stdin.read().strip().splitlines()\nprint(search(json.loads(lines[0]), int(lines[1])))`,
      java: `{{USER_CODE}}\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.nextLine().trim();\n        int target = Integer.parseInt(sc.nextLine().trim());\n        String inner = line.substring(1, line.length() - 1).trim();\n        int[] nums = Arrays.stream(inner.split(",")).map(String::trim).mapToInt(Integer::parseInt).toArray();\n        System.out.println(new Solution().search(nums, target));\n    }\n}`,
      cpp: `#include <iostream>\n#include <sstream>\n#include <string>\n{{USER_CODE}}\nint main() {\n    string line; getline(cin, line);\n    int target; cin >> target;\n    vector<int> nums;\n    stringstream ss(line.substr(1, line.size() - 2));\n    string item;\n    while (getline(ss, item, ',')) if (!item.empty()) nums.push_back(stoi(item));\n    cout << Solution().search(nums, target) << endl;\n    return 0;\n}`
    },
    testCases: [
      { id: 1, displayInput: "nums = [4,5,6,7,0,1,2], target = 0", stdin: "[4,5,6,7,0,1,2]\n0", expectedOutput: "4", isHidden: false },
      { id: 2, displayInput: "nums = [4,5,6,7,0,1,2], target = 3", stdin: "[4,5,6,7,0,1,2]\n3", expectedOutput: "-1", isHidden: false },
      { id: 3, displayInput: "nums = [1], target = 0", stdin: "[1]\n0", expectedOutput: "-1", isHidden: true },
      { id: 4, displayInput: "nums = [6,7,1,2,3,4,5], target = 6", stdin: "[6,7,1,2,3,4,5]\n6", expectedOutput: "0", isHidden: true }
    ]
  },

  {
    slug: "merge-intervals",
    title: "Merge Intervals",
    difficulty: "Easy-Medium",
    topic: "Sorting",
    description:
      "Given an array of intervals where intervals[i] = [start_i, end_i], merge all overlapping intervals and return an array of the non-overlapping intervals sorted by start time that cover all the intervals in the input.",
    inputFormat: "A 2D integer array intervals where each item is [start, end].",
    outputFormat: "A 2D integer array of merged non-overlapping intervals.",
    constraints: [
      "1 <= intervals.length <= 10^4",
      "intervals[i].length == 2",
      "0 <= start_i <= end_i <= 10^4"
    ],
    examples: [
      {
        input: "intervals = [[1,3],[2,6],[8,10],[15,18]]",
        output: "[[1,6],[8,10],[15,18]]",
        explanation: "Intervals [1,3] and [2,6] overlap and merge into [1,6]."
      },
      {
        input: "intervals = [[1,4],[4,5]]",
        output: "[[1,5]]",
        explanation: "Touching intervals [1,4] and [4,5] are considered overlapping."
      }
    ],
    starterCode: {
      javascript: `function mergeIntervals(intervals) {\n  // Write your solution here\n  return [];\n}\n`,
      python: `def merge_intervals(intervals):\n    # Write your solution here\n    return []\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int[][] merge(int[][] intervals) {\n        // Write your solution here\n        return new int[][]{};\n    }\n}\n`,
      cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<vector<int>> merge(vector<vector<int>>& intervals) {\n        // Write your solution here\n        return {};\n    }\n};\n`
    },
    harness: {
      javascript: `{{USER_CODE}}\nconst fs = require("fs");\nconst intervals = JSON.parse(fs.readFileSync(0, "utf8").trim());\nconsole.log(JSON.stringify(mergeIntervals(intervals)));`,
      python: `import sys, json\n{{USER_CODE}}\nintervals = json.loads(sys.stdin.read().strip())\nprint(json.dumps(merge_intervals(intervals), separators=(",", ":")))`,
      java: `{{USER_CODE}}\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = Integer.parseInt(sc.nextLine().trim());\n        int[][] intervals = new int[n][2];\n        for (int i = 0; i < n; i++) {\n            String[] parts = sc.nextLine().trim().split(" ");\n            intervals[i][0] = Integer.parseInt(parts[0]);\n            intervals[i][1] = Integer.parseInt(parts[1]);\n        }\n        int[][] res = new Solution().merge(intervals);\n        StringBuilder sb = new StringBuilder("[");\n        for (int i = 0; i < res.length; i++) {\n            if (i > 0) sb.append(",");\n            sb.append("[").append(res[i][0]).append(",").append(res[i][1]).append("]");\n        }\n        sb.append("]");\n        System.out.println(sb.toString());\n    }\n}`,
      cpp: `#include <iostream>\n{{USER_CODE}}\nint main() {\n    int n; cin >> n;\n    vector<vector<int>> intervals(n, vector<int>(2));\n    for (int i = 0; i < n; i++) cin >> intervals[i][0] >> intervals[i][1];\n    auto res = Solution().merge(intervals);\n    cout << "[";\n    for (size_t i = 0; i < res.size(); i++) {\n        if (i) cout << ",";\n        cout << "[" << res[i][0] << "," << res[i][1] << "]";\n    }\n    cout << "]" << endl;\n    return 0;\n}`
    },
    // Note: JS/Python read JSON on line 1, Java/C++ read count + pairs; let's unify stdin to simple line format across all 4 languages!
    unifiedStdinFormat: true,
    testCases: [
      { id: 1, displayInput: "intervals = [[1,3],[2,6],[8,10],[15,18]]", stdin: "4\n1 3\n2 6\n8 10\n15 18", expectedOutput: "[[1,6],[8,10],[15,18]]", isHidden: false },
      { id: 2, displayInput: "intervals = [[1,4],[4,5]]", stdin: "2\n1 4\n4 5", expectedOutput: "[[1,5]]", isHidden: false },
      { id: 3, displayInput: "intervals = [[6,8],[1,9],[2,4],[4,7]]", stdin: "4\n6 8\n1 9\n2 4\n4 7", expectedOutput: "[[1,9]]", isHidden: true },
      { id: 4, displayInput: "intervals = [[1,2],[5,6]]", stdin: "2\n1 2\n5 6", expectedOutput: "[[1,2],[5,6]]", isHidden: true }
    ]
  },

  {
    slug: "power-exponentiation",
    title: "Fast Modular Power",
    difficulty: "Easy-Medium",
    topic: "Recursion",
    description:
      "Implement fast exponentiation using recursion (divide and conquer) to compute (base^exp) % mod for non-negative integer exp and positive integer mod. Aim for O(log exp) time complexity.",
    inputFormat: "Three integers: base, exp, and mod.",
    outputFormat: "A single integer representing (base^exp) % mod.",
    constraints: [
      "0 <= base <= 10^6",
      "0 <= exp <= 10^9",
      "1 <= mod <= 10^9 + 7"
    ],
    examples: [
      {
        input: "base = 2, exp = 10, mod = 1000",
        output: "24",
        explanation: "2^10 = 1024, and 1024 % 1000 = 24."
      },
      {
        input: "base = 3, exp = 5, mod = 100",
        output: "43",
        explanation: "3^5 = 243, and 243 % 100 = 43."
      }
    ],
    starterCode: {
      javascript: `function modPow(base, exp, mod) {\n  // Write your recursive divide-and-conquer solution here\n  return 0;\n}\n`,
      python: `def mod_pow(base, exp, mod):\n    # Write your recursive divide-and-conquer solution here\n    return 0\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public long modPow(long base, long exp, long mod) {\n        // Write your recursive divide-and-conquer solution here\n        return 0;\n    }\n}\n`,
      cpp: `#include <cstdint>\nusing namespace std;\n\nclass Solution {\npublic:\n    long long modPow(long long base, long long exp, long long mod) {\n        // Write your recursive divide-and-conquer solution here\n        return 0;\n    }\n};\n`
    },
    harness: {
      javascript: `{{USER_CODE}}\nconst fs = require("fs");\nconst [b, e, m] = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\nconsole.log(String(modPow(b, e, m)));`,
      python: `import sys\n{{USER_CODE}}\nb, e, m = map(int, sys.stdin.read().strip().split())\nprint(mod_pow(b, e, m))`,
      java: `{{USER_CODE}}\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long b = sc.nextLong(), e = sc.nextLong(), m = sc.nextLong();\n        System.out.println(new Solution().modPow(b, e, m));\n    }\n}`,
      cpp: `#include <iostream>\n{{USER_CODE}}\nint main() {\n    long long b, e, m; cin >> b >> e >> m;\n    cout << Solution().modPow(b, e, m) << endl;\n    return 0;\n}`
    },
    testCases: [
      { id: 1, displayInput: "base = 2, exp = 10, mod = 1000", stdin: "2 10 1000", expectedOutput: "24", isHidden: false },
      { id: 2, displayInput: "base = 3, exp = 5, mod = 100", stdin: "3 5 100", expectedOutput: "43", isHidden: false },
      { id: 3, displayInput: "base = 7, exp = 0, mod = 13", stdin: "7 0 13", expectedOutput: "1", isHidden: true },
      { id: 4, displayInput: "base = 5, exp = 117, mod = 19", stdin: "5 117 19", expectedOutput: "1", isHidden: true }
    ]
  },

  // ===================== MEDIUM (Question 3 Pool) =====================
  {
    slug: "longest-substring-without-repeating",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    topic: "Sliding Window",
    description:
      "Given a string s, find the length of the longest contiguous substring without repeating characters.",
    inputFormat: "A single string s.",
    outputFormat: "An integer representing the length of the longest substring with all unique characters.",
    constraints: [
      "0 <= s.length <= 5 * 10^4",
      "s consists of English letters, digits, symbols, and spaces."
    ],
    examples: [
      {
        input: 's = "abcabcbb"',
        output: "3",
        explanation: 'The longest substring without repeating characters is "abc", with length 3.'
      },
      {
        input: 's = "bbbbb"',
        output: "1",
        explanation: 'The longest substring without repeating characters is "b", with length 1.'
      }
    ],
    starterCode: {
      javascript: `function lengthOfLongestSubstring(s) {\n  // Write your solution here\n  return 0;\n}\n`,
      python: `def length_of_longest_substring(s):\n    # Write your solution here\n    return 0\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Write your solution here\n        return 0;\n    }\n}\n`,
      cpp: `#include <string>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\n\nclass Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        // Write your solution here\n        return 0;\n    }\n};\n`
    },
    harness: {
      javascript: `{{USER_CODE}}\nconst fs = require("fs");\nconst raw = fs.readFileSync(0, "utf8").replace(/\\r?\\n$/, "");\nconsole.log(String(lengthOfLongestSubstring(raw)));`,
      python: `import sys\n{{USER_CODE}}\ns = sys.stdin.read().rstrip("\\r\\n")\nprint(length_of_longest_substring(s))`,
      java: `{{USER_CODE}}\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.hasNextLine() ? sc.nextLine() : "";\n        System.out.println(new Solution().lengthOfLongestSubstring(s));\n    }\n}`,
      cpp: `#include <iostream>\n{{USER_CODE}}\nint main() {\n    string s;\n    getline(cin, s);\n    cout << Solution().lengthOfLongestSubstring(s) << endl;\n    return 0;\n}`
    },
    testCases: [
      { id: 1, displayInput: 's = "abcabcbb"', stdin: "abcabcbb", expectedOutput: "3", isHidden: false },
      { id: 2, displayInput: 's = "bbbbb"', stdin: "bbbbb", expectedOutput: "1", isHidden: false },
      { id: 3, displayInput: 's = "pwwkew"', stdin: "pwwkew", expectedOutput: "3", isHidden: true },
      { id: 4, displayInput: 's = "dvdf"', stdin: "dvdf", expectedOutput: "3", isHidden: true }
    ]
  },

  {
    slug: "coin-change-min",
    title: "Coin Change (Minimum Coins)",
    difficulty: "Medium",
    topic: "Basic Dynamic Programming",
    description:
      "You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money. Return the fewest number of coins that you need to make up that amount. If that amount cannot be made up by any combination of the coins, return -1. You have an infinite supply of each coin denomination.",
    inputFormat: "An integer array coins and a non-negative integer amount.",
    outputFormat: "An integer representing the minimum number of coins, or -1 if impossible.",
    constraints: [
      "1 <= coins.length <= 12",
      "1 <= coins[i] <= 10^4",
      "0 <= amount <= 10^4"
    ],
    examples: [
      {
        input: "coins = [1, 2, 5], amount = 11",
        output: "3",
        explanation: "11 = 5 + 5 + 1, requiring 3 coins."
      },
      {
        input: "coins = [2], amount = 3",
        output: "-1",
        explanation: "No combination of 2-value coins sums to 3."
      }
    ],
    starterCode: {
      javascript: `function coinChange(coins, amount) {\n  // Write your solution here\n  return -1;\n}\n`,
      python: `def coin_change(coins, amount):\n    # Write your solution here\n    return -1\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int coinChange(int[] coins, int amount) {\n        // Write your solution here\n        return -1;\n    }\n}\n`,
      cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\n\nclass Solution {\npublic:\n    int coinChange(vector<int>& coins, int amount) {\n        // Write your solution here\n        return -1;\n    }\n};\n`
    },
    harness: {
      javascript: `{{USER_CODE}}\nconst fs = require("fs");\nconst lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);\nconsole.log(String(coinChange(JSON.parse(lines[0]), Number(lines[1]))));`,
      python: `import sys, json\n{{USER_CODE}}\nlines = sys.stdin.read().strip().splitlines()\nprint(coin_change(json.loads(lines[0]), int(lines[1])))`,
      java: `{{USER_CODE}}\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.nextLine().trim();\n        int amount = Integer.parseInt(sc.nextLine().trim());\n        String inner = line.substring(1, line.length() - 1).trim();\n        int[] coins = Arrays.stream(inner.split(",")).map(String::trim).mapToInt(Integer::parseInt).toArray();\n        System.out.println(new Solution().coinChange(coins, amount));\n    }\n}`,
      cpp: `#include <iostream>\n#include <sstream>\n#include <string>\n{{USER_CODE}}\nint main() {\n    string line; getline(cin, line);\n    int amount; cin >> amount;\n    vector<int> coins;\n    stringstream ss(line.substr(1, line.size() - 2));\n    string item;\n    while (getline(ss, item, ',')) if (!item.empty()) coins.push_back(stoi(item));\n    cout << Solution().coinChange(coins, amount) << endl;\n    return 0;\n}`
    },
    testCases: [
      { id: 1, displayInput: "coins = [1,2,5], amount = 11", stdin: "[1,2,5]\n11", expectedOutput: "3", isHidden: false },
      { id: 2, displayInput: "coins = [2], amount = 3", stdin: "[2]\n3", expectedOutput: "-1", isHidden: false },
      { id: 3, displayInput: "coins = [1], amount = 0", stdin: "[1]\n0", expectedOutput: "0", isHidden: true },
      { id: 4, displayInput: "coins = [1,3,4], amount = 6", stdin: "[1,3,4]\n6", expectedOutput: "2", isHidden: true }
    ]
  },

  {
    slug: "remove-nth-from-end-list",
    title: "Remove Nth Node From End of Linked List",
    difficulty: "Medium",
    topic: "Linked Lists",
    description:
      "Given the head of a singly linked list (represented as an array of node values in order) and an integer n, remove the nth node from the end of the list and return the resulting node values as an array. Use a single-pass two-pointer approach over the linked list structure.",
    inputFormat: "An integer array representing linked list node values, and an integer n.",
    outputFormat: "An integer array representing the updated linked list values.",
    constraints: [
      "1 <= list length <= 1000",
      "1 <= n <= list length"
    ],
    examples: [
      {
        input: "head = [1, 2, 3, 4, 5], n = 2",
        output: "[1,2,3,5]",
        explanation: "The 2nd node from the end is 4; removing it leaves [1,2,3,5]."
      },
      {
        input: "head = [1, 2], n = 1",
        output: "[1]",
        explanation: "Removing the last node leaves [1]."
      }
    ],
    starterCode: {
      javascript: `// ListNode: { val, next }\nfunction removeNthFromEnd(head, n) {\n  // Write your solution here and return the new head\n  return head;\n}\n`,
      python: `# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\ndef remove_nth_from_end(head, n):\n    # Write your solution here and return the new head\n    return head\n`,
      java: `import java.util.*;\n\n// ListNode is pre-defined: class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }\nclass Solution {\n    public ListNode removeNthFromEnd(ListNode head, int n) {\n        // Write your solution here and return the new head\n        return head;\n    }\n}\n`,
      cpp: `#include <vector>\nusing namespace std;\n\n// ListNode is pre-defined: struct ListNode { int val; ListNode* next; ListNode(int x): val(x), next(nullptr) {} };\nclass Solution {\npublic:\n    ListNode* removeNthFromEnd(ListNode* head, int n) {\n        // Write your solution here and return the new head\n        return head;\n    }\n};\n`
    },
    harness: {
      javascript: `function ListNode(val, next = null) { this.val = val; this.next = next; }\n{{USER_CODE}}\nconst fs = require("fs");\nconst lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);\nconst arr = JSON.parse(lines[0]);\nconst n = Number(lines[1]);\nlet dummy = new ListNode(0), cur = dummy;\nfor (const v of arr) { cur.next = new ListNode(v); cur = cur.next; }\nlet resHead = removeNthFromEnd(dummy.next, n);\nconst out = [];\nwhile (resHead) { out.push(resHead.val); resHead = resHead.next; }\nconsole.log(JSON.stringify(out));`,
      python: `import sys, json\nclass ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n{{USER_CODE}}\nlines = sys.stdin.read().strip().splitlines()\narr = json.loads(lines[0])\nn = int(lines[1])\ndummy = ListNode(0)\ncur = dummy\nfor v in arr:\n    cur.next = ListNode(v)\n    cur = cur.next\nres = remove_nth_from_end(dummy.next, n)\nout = []\nwhile res:\n    out.append(res.val)\n    res = res.next\nprint(json.dumps(out, separators=(",", ":")))`,
      java: `{{USER_CODE}}\nclass ListNode { int val; ListNode next; ListNode(int v) { val = v; } }\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.nextLine().trim();\n        int n = Integer.parseInt(sc.nextLine().trim());\n        String inner = line.substring(1, line.length() - 1).trim();\n        int[] arr = inner.isEmpty() ? new int[0] : Arrays.stream(inner.split(",")).map(String::trim).mapToInt(Integer::parseInt).toArray();\n        ListNode dummy = new ListNode(0), cur = dummy;\n        for (int v : arr) { cur.next = new ListNode(v); cur = cur.next; }\n        ListNode res = new Solution().removeNthFromEnd(dummy.next, n);\n        StringBuilder sb = new StringBuilder("[");\n        boolean first = true;\n        while (res != null) {\n            if (!first) sb.append(",");\n            sb.append(res.val);\n            first = false;\n            res = res.next;\n        }\n        sb.append("]");\n        System.out.println(sb.toString());\n    }\n}`,
      cpp: `#include <iostream>\n#include <sstream>\n#include <string>\nstruct ListNode { int val; ListNode* next; ListNode(int x): val(x), next(nullptr) {} };\n{{USER_CODE}}\nint main() {\n    string line; getline(cin, line);\n    int n; cin >> n;\n    ListNode dummy(0); ListNode* cur = &dummy;\n    stringstream ss(line.substr(1, line.size() - 2));\n    string item;\n    while (getline(ss, item, ',')) {\n        if (!item.empty()) { cur->next = new ListNode(stoi(item)); cur = cur->next; }\n    }\n    ListNode* res = Solution().removeNthFromEnd(dummy.next, n);\n    cout << "[";\n    bool first = true;\n    while (res) {\n        if (!first) cout << ",";\n        cout << res->val;\n        first = false;\n        res = res->next;\n    }\n    cout << "]" << endl;\n    return 0;\n}`
    },
    testCases: [
      { id: 1, displayInput: "head = [1,2,3,4,5], n = 2", stdin: "[1,2,3,4,5]\n2", expectedOutput: "[1,2,3,5]", isHidden: false },
      { id: 2, displayInput: "head = [1,2], n = 1", stdin: "[1,2]\n1", expectedOutput: "[1]", isHidden: false },
      { id: 3, displayInput: "head = [1], n = 1", stdin: "[1]\n1", expectedOutput: "[]", isHidden: true },
      { id: 4, displayInput: "head = [10,20,30], n = 3", stdin: "[10,20,30]\n3", expectedOutput: "[20,30]", isHidden: true }
    ]
  },

  {
    slug: "binary-tree-right-side-view",
    title: "Binary Tree Maximum Level Sum",
    difficulty: "Medium",
    topic: "Trees",
    description:
      "Given the root of a binary tree, return the maximum sum of any single level in the tree (level 1 is the root, level 2 is its children, etc.). If the tree is empty, return 0.",
    inputFormat: "A level-order binary tree array where null represents missing nodes.",
    outputFormat: "An integer representing the maximum sum across all levels.",
    constraints: [
      "0 <= number of nodes <= 10^4",
      "-10^5 <= Node.val <= 10^5"
    ],
    examples: [
      {
        input: "root = [1, 7, 0, 7, -8, null, null]",
        output: "7",
        explanation: "Level 1 sum = 1, Level 2 sum = 7 + 0 = 7, Level 3 sum = 7 + (-8) = -1. Maximum is 7."
      },
      {
        input: "root = [10, 5, 15, 3, 7, null, 18]",
        output: "28",
        explanation: "Level 1 = 10, Level 2 = 20, Level 3 = 3 + 7 + 18 = 28."
      }
    ],
    starterCode: {
      javascript: `// TreeNode: { val, left, right }\nfunction maxLevelSum(root) {\n  // Write your BFS/DFS tree solution here\n  return 0;\n}\n`,
      python: `# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\ndef max_level_sum(root):\n    # Write your BFS/DFS tree solution here\n    return 0\n`,
      java: `import java.util.*;\n\n// TreeNode is pre-defined: class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }\nclass Solution {\n    public int maxLevelSum(TreeNode root) {\n        // Write your BFS/DFS tree solution here\n        return 0;\n    }\n}\n`,
      cpp: `#include <queue>\n#include <algorithm>\n#include <climits>\nusing namespace std;\n\n// TreeNode is pre-defined: struct TreeNode { int val; TreeNode *left, *right; TreeNode(int x): val(x), left(nullptr), right(nullptr) {} };\nclass Solution {\npublic:\n    int maxLevelSum(TreeNode* root) {\n        // Write your BFS/DFS tree solution here\n        return 0;\n    }\n};\n`
    },
    harness: {
      javascript: `function TreeNode(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }\n{{USER_CODE}}\nconst fs = require("fs");\nconst arr = JSON.parse(fs.readFileSync(0, "utf8").trim());\nfunction buildTree(vals) {\n  if (!vals.length || vals[0] === null) return null;\n  const root = new TreeNode(vals[0]);\n  const q = [root]; let i = 1;\n  while (q.length && i < vals.length) {\n    const node = q.shift();\n    if (i < vals.length && vals[i] !== null) { node.left = new TreeNode(vals[i]); q.push(node.left); }\n    i++;\n    if (i < vals.length && vals[i] !== null) { node.right = new TreeNode(vals[i]); q.push(node.right); }\n    i++;\n  }\n  return root;\n}\nconsole.log(String(maxLevelSum(buildTree(arr))));`,
      python: `import sys, json\nfrom collections import deque\nclass TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n{{USER_CODE}}\narr = json.loads(sys.stdin.read().strip())\ndef build_tree(vals):\n    if not vals or vals[0] is None: return None\n    root = TreeNode(vals[0])\n    q = deque([root])\n    i = 1\n    while q and i < len(vals):\n        node = q.popleft()\n        if i < len(vals) and vals[i] is not None:\n            node.left = TreeNode(vals[i])\n            q.append(node.left)\n        i += 1\n        if i < len(vals) and vals[i] is not None:\n            node.right = TreeNode(vals[i])\n            q.append(node.right)\n        i += 1\n    return root\nprint(max_level_sum(build_tree(arr)))`,
      java: `{{USER_CODE}}\nclass TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }\npublic class Main {\n    static TreeNode build(String line) {\n        String inner = line.substring(1, line.length() - 1).trim();\n        if (inner.isEmpty()) return null;\n        String[] parts = inner.split(",");\n        if (parts[0].trim().equals("null")) return null;\n        TreeNode root = new TreeNode(Integer.parseInt(parts[0].trim()));\n        Queue<TreeNode> q = new LinkedList<>();\n        q.add(root);\n        int i = 1;\n        while (!q.isEmpty() && i < parts.length) {\n            TreeNode node = q.poll();\n            if (i < parts.length && !parts[i].trim().equals("null")) {\n                node.left = new TreeNode(Integer.parseInt(parts[i].trim()));\n                q.add(node.left);\n            }\n            i++;\n            if (i < parts.length && !parts[i].trim().equals("null")) {\n                node.right = new TreeNode(Integer.parseInt(parts[i].trim()));\n                q.add(node.right);\n            }\n            i++;\n        }\n        return root;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.nextLine().trim();\n        System.out.println(new Solution().maxLevelSum(build(line)));\n    }\n}`,
      cpp: `#include <iostream>\n#include <sstream>\n#include <string>\n#include <vector>\nstruct TreeNode { int val; TreeNode *left, *right; TreeNode(int x): val(x), left(nullptr), right(nullptr) {} };\n{{USER_CODE}}\nTreeNode* build(const string& line) {\n    string inner = line.substr(1, line.size() - 2);\n    if (inner.empty()) return nullptr;\n    vector<string> parts;\n    stringstream ss(inner); string item;\n    while (getline(ss, item, ',')) {\n        item.erase(0, item.find_first_not_of(" "));\n        item.erase(item.find_last_not_of(" ") + 1);\n        parts.push_back(item);\n    }\n    if (parts.empty() || parts[0] == "null") return nullptr;\n    TreeNode* root = new TreeNode(stoi(parts[0]));\n    queue<TreeNode*> q; q.push(root);\n    size_t i = 1;\n    while (!q.empty() && i < parts.size()) {\n        TreeNode* node = q.front(); q.pop();\n        if (i < parts.size() && parts[i] != "null") { node->left = new TreeNode(stoi(parts[i])); q.push(node->left); }\n        i++;\n        if (i < parts.size() && parts[i] != "null") { node->right = new TreeNode(stoi(parts[i])); q.push(node->right); }\n        i++;\n    }\n    return root;\n}\nint main() {\n    string line; getline(cin, line);\n    cout << Solution().maxLevelSum(build(line)) << endl;\n    return 0;\n}`
    },
    testCases: [
      { id: 1, displayInput: "root = [1,7,0,7,-8,null,null]", stdin: "[1,7,0,7,-8,null,null]", expectedOutput: "7", isHidden: false },
      { id: 2, displayInput: "root = [10,5,15,3,7,null,18]", stdin: "[10,5,15,3,7,null,18]", expectedOutput: "28", isHidden: false },
      { id: 3, displayInput: "root = [-10,-20,-30]", stdin: "[-10,-20,-30]", expectedOutput: "-10", isHidden: true },
      { id: 4, displayInput: "root = [5,2,3,4,4,4,4]", stdin: "[5,2,3,4,4,4,4]", expectedOutput: "16", isHidden: true }
    ]
  }
];

// Fix merge-intervals JS & Python harness to match unified line stdin format
const mergeIntervalsQ = DSA_QUESTIONS.find((q) => q.slug === "merge-intervals");
if (mergeIntervalsQ) {
  mergeIntervalsQ.harness.javascript = `{{USER_CODE}}
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);
const n = Number(lines[0]);
const intervals = [];
for (let i = 1; i <= n; i++) {
  intervals.push(lines[i].trim().split(/\\s+/).map(Number));
}
console.log(JSON.stringify(mergeIntervals(intervals)));`;

  mergeIntervalsQ.harness.python = `import sys, json
{{USER_CODE}}
lines = sys.stdin.read().strip().splitlines()
n = int(lines[0])
intervals = [list(map(int, lines[i].split())) for i in range(1, n + 1)]
print(json.dumps(merge_intervals(intervals), separators=(",", ":")))`;
}

export const getQuestionBySlug = (slug) =>
  DSA_QUESTIONS.find((q) => q.slug === slug) || null;

/**
 * Selects exactly 3 DSA questions with exact difficulty progression:
 * Q1: Easy, Q2: Easy-Medium, Q3: Medium
 * Guarantees 3 distinct DSA topics.
 */
export const selectThreeDistinctQuestions = () => {
  const easyPool = DSA_QUESTIONS.filter((q) => q.difficulty === "Easy");
  const easyMedPool = DSA_QUESTIONS.filter((q) => q.difficulty === "Easy-Medium");
  const medPool = DSA_QUESTIONS.filter((q) => q.difficulty === "Medium");

  const pickRandom = (arr, excludeTopics) => {
    const valid = arr.filter((q) => !excludeTopics.has(q.topic));
    const source = valid.length ? valid : arr;
    return source[Math.floor(Math.random() * source.length)];
  };

  const usedTopics = new Set();
  const q1 = pickRandom(easyPool, usedTopics);
  usedTopics.add(q1.topic);

  const q2 = pickRandom(easyMedPool, usedTopics);
  usedTopics.add(q2.topic);

  const q3 = pickRandom(medPool, usedTopics);
  usedTopics.add(q3.topic);

  return [q1, q2, q3];
};

/**
 * Strips hidden test cases and server-only execution harnesses before sending to frontend.
 */
export const sanitizeQuestionForClient = (question) => {
  if (!question) return null;
  return {
    slug: question.slug,
    title: question.title,
    difficulty: question.difficulty,
    topic: question.topic,
    description: question.description,
    inputFormat: question.inputFormat,
    outputFormat: question.outputFormat,
    constraints: question.constraints,
    examples: question.examples,
    starterCode: question.starterCode,
    sampleTestCases: question.testCases
      .filter((tc) => !tc.isHidden)
      .map((tc) => ({
        id: tc.id,
        input: tc.displayInput,
        expectedOutput: tc.expectedOutput,
      })),
    totalTestCases: question.testCases.length,
  };
};
