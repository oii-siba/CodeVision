export const CODE_PRESETS = [
  {
    id: 'c-addition',
    title: 'C — Sum of Two Numbers',
    category: 'Basics',
    language: 'c',
    difficulty: 'Beginner',
    description: 'Allocate two integer memory blocks and animate their addition into sum.',
    code: `#include <stdio.h>

int main() {
    int a = 5;
    int b = 10;
    int sum = a + b;

    printf("Sum: %d", sum);
    return 0;
}`,
  },
  {
    id: 'c-complete-demo',
    title: 'C — Array, Loop, If-Else & Function',
    category: 'Complete Demo',
    language: 'c',
    difficulty: 'Beginner',
    description: 'Demonstrates variables, arrays, for-loop, if-else branching, and a function call.',
    code: `#include <stdio.h>

int doubleVal(int x) {
    return x * 2;
}

int main() {
    int arr[] = {3, 8, 5};
    int total = 0;
    for (int i = 0; i < 3; i++) {
        if (arr[i] > 4) {
            total += doubleVal(arr[i]);
        } else {
            total += arr[i];
        }
    }
    printf("Total: %d", total);
    return 0;
}`,
  },
  {
    id: 'c-pointers',
    title: 'C — Pointers & Memory Addresses',
    category: 'Pointers',
    language: 'c',
    difficulty: 'Intermediate',
    description: 'See how pointer p stores the address of x and modifies x via *p.',
    code: `#include <stdio.h>

int main() {
    int x = 10;
    int *p = &x;
    *p = 25;

    printf("x = %d", x);
    return 0;
}`,
  },
  {
    id: 'c-struct-linked-list',
    title: 'C — Linked List Traversal (struct Node & current)',
    category: 'Data Structures',
    language: 'c',
    difficulty: 'Beginner',
    description: 'Interactive whiteboard traversal showing data, next references, and current pointer movement.',
    code: `#include <stdio.h>

struct Node {
    int data;
    struct Node *next;
};

int main() {
    struct Node a, b, c;
    a.data = 10;
    b.data = 20;
    c.data = 30;
    a.next = &b;
    b.next = &c;
    c.next = NULL;

    struct Node *current = &a;
    while (current != NULL) {
        printf("%d\\n", current->data);
        current = current->next;
    }
    return 0;
}`,
  },
  {
    id: 'c-linked-list',
    title: 'C — Linked List Nodes & Traversal',
    category: 'Data Structures',
    language: 'c',
    difficulty: 'Intermediate',
    description: 'Allocate heap nodes, link head -> second -> third, and traverse.',
    code: `#include <stdio.h>

int main() {
    Node *head = new Node(10);
    Node *second = new Node(20);
    Node *third = new Node(30);
    head->next = second;
    second->next = third;
    Node *curr = head;
    curr = curr->next;

    printf("Node: %d", curr->data);
    return 0;
}`,
  },
  {
    id: 'python-recursion',
    title: 'Python — Recursive Factorial',
    category: 'Recursion',
    language: 'python',
    difficulty: 'Intermediate',
    description: 'Watch stack frames push and pop during recursive calls to fact(3).',
    code: `def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)

result = fact(3)
print("Factorial:", result)`,
  },
  {
    id: 'js-array-loop',
    title: 'JavaScript — Array & Loop Sum',
    category: 'Arrays & Loops',
    language: 'javascript',
    difficulty: 'Beginner',
    description: 'Visualize indexed array memory cells and a loop accumulator.',
    code: `let nums = [4, 7, 2, 9];
let sum = 0;
for (let i = 0; i < 4; i++) {
    sum += nums[i];
}
console.log("Total:", sum);`,
  },
  {
    id: 'js-bubble-sort',
    title: 'JavaScript — Bubble Sort (Comparisons & Swaps)',
    category: 'Sorting',
    language: 'javascript',
    difficulty: 'Intermediate',
    description: 'Animate array element comparisons and swaps step by step.',
    code: `let arr = [9, 4, 7, 2];
for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3 - i; j++) {
        if (arr[j] > arr[j + 1]) {
            let temp = arr[j];
            arr[j] = arr[j + 1];
            arr[j + 1] = temp;
        }
    }
}
console.log("Sorted:", arr[0]);`,
  },
  {
    id: 'c-nested-loops',
    title: 'C — Nested Loops Matrix Counter',
    category: 'Loops',
    language: 'c',
    difficulty: 'Intermediate',
    description: 'Visualize outer and inner loop levels executing together.',
    code: `#include <stdio.h>

int main() {
    int count = 0;
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 2; j++) {
            count += 1;
        }
    }
    printf("Count: %d", count);
    return 0;
}`,
  },
  {
    id: 'c-linked-list-reverse',
    title: 'C — Linked List Reversal',
    category: 'Data Structures',
    language: 'c',
    difficulty: 'Advanced',
    description: 'Watch prev, curr, and next pointers redirect node links.',
    code: `#include <stdio.h>

int main() {
    Node *head = new Node(10);
    Node *second = new Node(20);
    head->next = second;
    Node *prev = NULL;
    Node *curr = head;
    Node *next = curr->next;
    curr->next = prev;
    prev = curr;
    curr = next;
    head = prev;
    printf("Head: %d", head->data);
    return 0;
}`,
  },
  {
    id: 'py-fibonacci',
    title: 'Python — Fibonacci Recursion',
    category: 'Recursion',
    language: 'python',
    difficulty: 'Intermediate',
    description: 'Trace recursive call stack frames for fib(4).',
    code: `def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

ans = fib(4)
print("Fib:", ans)`,
  },
  {
    id: 'c-binary-search',
    title: 'C — Binary Search in Sorted Array',
    category: 'Searching',
    language: 'c',
    difficulty: 'Intermediate',
    description: 'Track low, mid, and high indexes while searching for target 7.',
    code: `#include <stdio.h>

int main() {
    int arr[] = {2, 5, 7, 11, 15};
    int low = 0;
    int high = 4;
    int target = 7;
    int found = -1;
    while (low <= high) {
        int mid = (low + high) / 2;
        if (arr[mid] == target) {
            found = mid;
            low = high + 1;
        }
        if (arr[mid] < target) {
            low = mid + 1;
        }
    }
    printf("Index: %d", found);
    return 0;
}`,
  },
  {
    id: 'js-stack-ops',
    title: 'JavaScript — Stack Push & Pop',
    category: 'Data Structures',
    language: 'javascript',
    difficulty: 'Beginner',
    description: 'Visualize top pointer and stack capacity during push and pop.',
    code: `let stack = [0, 0, 0];
let top = -1;
top = top + 1;
stack[top] = 10;
top = top + 1;
stack[top] = 25;
let popped = stack[top];
top = top - 1;
console.log("Popped:", popped);`,
  },
  {
    id: 'c-multi-function-program',
    title: 'C — Multi-Function Program & Static Coverage',
    category: 'Functions',
    language: 'c',
    difficulty: 'Intermediate',
    description: 'Demonstrates multiple functions, unexecuted helper coverage, loops, conditions, and arrays.',
    code: `#include <stdio.h>

int unusedHelper(int v) {
    return v + 100;
}

int squareIfLarge(int x) {
    if (x > 4) {
        return x * x;
    }
    return x;
}

int main() {
    int nums[] = {2, 5, 3, 6};
    int sum = 0;
    for (int i = 0; i < 4; i++) {
        sum += squareIfLarge(nums[i]);
    }
    printf("Sum: %d", sum);
    return 0;
}`,
  },
  {
    id: 'java-condition',
    title: 'Java — Conditional Branching',
    category: 'Conditionals',
    language: 'java',
    difficulty: 'Beginner',
    description: 'Watch if/else condition evaluation and branch selection.',
    code: `public class Main {
    public static void main(String[] args) {
        int a = 18;
        int b = 12;
        int max = 0;
        if (a > b) {
            max = a;
        } else {
            max = b;
        }
        System.out.println("Max: " + max);
    }
}`,
  },
];
