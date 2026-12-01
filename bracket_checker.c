#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX 100

// Structure representing the Stack
struct Stack {
    char arr[MAX];
    int top;
};

// -------------------- Function Prototypes --------------------
void initStack(struct Stack *s);
int isFull(struct Stack *s);
int isEmpty(struct Stack *s);
void push(struct Stack *s, char ch);
char pop(struct Stack *s);
int isMatchingPair(char open, char close);
int areBracketsBalanced(char expr[]);

// ----------------------- Main Function -----------------------
int main() {
    char expr[MAX];

    printf("=== Bracket Balance Checker Using Stack ===\n");
    printf("Enter an expression: ");

    // fgets is used instead of scanf so expressions with spaces also work
    if (fgets(expr, MAX, stdin) != NULL) {
        // Strip the trailing newline character stored by fgets
        expr[strcspn(expr, "\n")] = '\0';
    }

    if (areBracketsBalanced(expr)) {
        printf("Result: Balanced\n");
    } else {
        printf("Result: Not Balanced\n");
    }

    return 0;
}

// -------------------- Function Definitions -------------------

// Initializes the stack by setting top to -1
void initStack(struct Stack *s) {
    s->top = -1;
}

// Returns 1 if stack has reached maximum capacity, else 0
int isFull(struct Stack *s) {
    return (s->top == MAX - 1);
}

// Returns 1 if stack has no elements, else 0
int isEmpty(struct Stack *s) {
    return (s->top == -1);
}

// Pushes an opening bracket onto the top of the stack
void push(struct Stack *s, char ch) {
    if (isFull(s)) {
        printf("Stack Overflow! Expression is too long.\n");
        exit(1);
    }
    s->top++;
    s->arr[s->top] = ch;
}

// Pops and returns the top character from the stack
char pop(struct Stack *s) {
    if (isEmpty(s)) {
        return '\0';
    }
    char poppedChar = s->arr[s->top];
    s->top--;
    return poppedChar;
}

// Checks whether an opening and closing bracket form a valid pair
int isMatchingPair(char open, char close) {
    if (open == '(' && close == ')') return 1;
    if (open == '{' && close == '}') return 1;
    if (open == '[' && close == ']') return 1;
    return 0;
}

// Scans the expression from left to right and checks bracket balance
int areBracketsBalanced(char expr[]) {
    struct Stack s;
    initStack(&s);

    for (int i = 0; expr[i] != '\0'; i++) {
        char current = expr[i];

        // 1. If current character is an opening bracket, push it onto the stack
        if (current == '(' || current == '{' || current == '[') {
            push(&s, current);
        }
        // 2. If current character is a closing bracket, check against top of stack
        else if (current == ')' || current == '}' || current == ']') {
            // If stack is empty, there is no matching opening bracket
            if (isEmpty(&s)) {
                return 0;
            }

            char topBracket = pop(&s);

            // If the popped opening bracket doesn't match the closing bracket
            if (!isMatchingPair(topBracket, current)) {
                return 0;
            }
        }
        // Other characters (operands/operators like a, +, 5) are ignored
    }

    // 3. If stack is empty at the end, every opening bracket was matched
    return isEmpty(&s);
}
