# Bracket Balance Checker — Stack ADT Visualizer

An interactive web-based **Bracket Balance Checker** built with HTML, CSS, and Vanilla JavaScript using the **Stack Abstract Data Type (LIFO)**. It bridges real-world syntax validation (C code blocks, algebraic formulas, JSON payloads) with standard Data Structures & Algorithms (DSA) test cases.

**Live Demo:** https://tamal4030.github.io/Bracket-Checker/

**Report File:** https://drive.google.com/file/d/1LXb_ShrdhO2n4K-C5ZuJuFxyVVRG9GzP/view?usp=sharing

## Features
- **Real-World & DSA Presets:** Test C functions, algebraic expressions, JSON objects, and classic edge cases (`({[]})`, `([)]`, `(()))`, `((a + b)`).
- **Live LIFO Stack Visualization:** Inspect `push()`, `pop()`, `peek()`, `isEmpty()`, and stack size in real time.
- **Step-by-Step & Instant Modes:** Trace character-by-character scanning via **Step**, **Auto-Play**, or **Check All**.
- **Diagnostic Feedback:** Highlights matched pairs, stack underflow, mismatches, and unclosed brackets with exact character indices.

## Repository Structure
- `index.html` — Page structure, preset controls, character tape, and live stack panel.
- `style.css` — Dark-slate responsive UI theme and semantic state highlights.
- `script.js` — `Stack` class implementation (`O(1)` operations) and `O(n)` bracket validation logic.
- `README.md` — Project overview and setup instructions.

## Run Locally
Open `index.html` directly in any modern web browser—no build tools or backend required.
