// ─── constants.js ────────────────────────────────────────────────────────────
// Supported languages + their Monaco / Judge0 ids

export const LANGUAGES = [
  { id: "javascript", label: "JavaScript", monacoId: "javascript", icon: "JS" },
  { id: "typescript", label: "TypeScript", monacoId: "typescript", icon: "TS" },
  { id: "python",     label: "Python 3",   monacoId: "python",     icon: "PY" },
  { id: "cpp",        label: "C++",        monacoId: "cpp",        icon: "C++" },
  { id: "c",          label: "C",          monacoId: "c",          icon: "C"  },
  { id: "java",       label: "Java",       monacoId: "java",       icon: "JV" },
  { id: "go",         label: "Go",         monacoId: "go",         icon: "GO" },
  { id: "rust",       label: "Rust",       monacoId: "rust",       icon: "RS" },
];

/** Default starter code per language */
export const DEFAULT_CODE = {
  javascript: `// Welcome to CodeInterview!
// Collaborative editor — changes sync in real time.

function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) return [map.get(complement), i];
    map.set(nums[i], i);
  }
  return [];
}

console.log(twoSum([2, 7, 11, 15], 9)); // [0, 1]
`,
  typescript: `// TypeScript starter
function add(a: number, b: number): number {
  return a + b;
}
console.log(add(3, 7));
`,
  python: `# Python 3 starter
def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []

print(two_sum([2, 7, 11, 15], 9))
`,
  cpp: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {1, 2, 3};
    for (int x : v) cout << x << " ";
    cout << endl;
    return 0;
}
`,
  c: `#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}
`,
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
`,
  go: `package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}
`,
  rust: `fn main() {
    println!("Hello, World!");
}
`,
};

export const ROLES = ["Interviewer", "Candidate"];

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
