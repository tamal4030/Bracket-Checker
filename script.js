// Stack Abstract Data Type (ADT) Implementation
function Stack() {
  this.items = [];
}

Stack.prototype.push = function (element) {
  this.items.push(element);
};

Stack.prototype.pop = function () {
  if (this.isEmpty()) return null;
  return this.items.pop();
};

Stack.prototype.peek = function () {
  if (this.isEmpty()) return null;
  return this.items[this.items.length - 1];
};

Stack.prototype.isEmpty = function () {
  return this.items.length === 0;
};

Stack.prototype.size = function () {
  return this.items.length;
};

Stack.prototype.clear = function () {
  this.items = [];
};

// Preset Scenarios: Bridging Real-World Syntax & DSA Test Cases
var PRESETS = {
  c_func: "int main() { if (arr[0] > 0) { return (a + b); } }",
  algebra: "{a + [b * (c - d)] / (e + f)}",
  json_obj: '{"user": "Tamal", "roles": ["admin", {"id": 101}]}',
  broken_c: "for (int i = 0; i < n; i++ { sum += arr[i]; }",
  tc_nested: "({[]})",
  tc_mismatch: "([)]",
  tc_extra_close: "(()))",
  tc_unclosed: "((a + b)"
};

var OPEN_BRACKETS = { "(": true, "{": true, "[": true };
var CLOSE_BRACKETS = { ")": true, "}": true, "]": true };
var MATCH_MAP = {
  ")": "(",
  "}": "{",
  "]": "["
};

// Application State
var stack = new Stack();
var expression = "";
var cursor = 0;
var cellStates = [];
var logs = [];
var finished = false;
var verdict = { status: "pending", title: "READY TO SCAN", desc: "" };
var autoTimer = null;

// DOM Elements
var exprInput = document.getElementById("exprInput");
var charTape = document.getElementById("charTape");
var cursorBadge = document.getElementById("cursorBadge");
var stackSizeBadge = document.getElementById("stackSizeBadge");
var peekVal = document.getElementById("peekVal");
var emptyVal = document.getElementById("emptyVal");
var stackContainer = document.getElementById("stackContainer");
var verdictBox = document.getElementById("verdictBox");
var verdictTitle = document.getElementById("verdictTitle");
var verdictDesc = document.getElementById("verdictDesc");
var traceLog = document.getElementById("traceLog");

var btnCheckAll = document.getElementById("btnCheckAll");
var btnStep = document.getElementById("btnStep");
var btnAuto = document.getElementById("btnAuto");
var btnReset = document.getElementById("btnReset");

function stopAutoPlay() {
  if (autoTimer !== null) {
    clearInterval(autoTimer);
    autoTimer = null;
    btnAuto.textContent = "Auto-Play";
  }
}

function resetState() {
  stopAutoPlay();
  stack.clear();
  expression = exprInput.value;
  cursor = 0;
  cellStates = [];
  for (var i = 0; i < expression.length; i++) {
    cellStates.push("pending");
  }
  logs = [];
  finished = false;
  verdict = {
    status: "pending",
    title: "READY TO SCAN",
    desc: 'Click "Check All" for instant validation or "Step" to trace each push/pop operation.'
  };
  render();
}

function stepForward() {
  if (finished) return;

  // Handle empty expression
  if (expression.length === 0) {
    finished = true;
    verdict = {
      status: "balanced",
      title: "RESULT: BALANCED (EMPTY EXPRESSION)",
      desc: "No brackets present; stack remains empty (isEmpty() == true)."
    };
    logs.push({ cls: "log-pop", text: "End of empty string -> Stack is empty -> Balanced." });
    stopAutoPlay();
    render();
    return;
  }

  // If all characters scanned, evaluate final stack emptiness
  if (cursor >= expression.length) {
    finished = true;
    stopAutoPlay();
    if (stack.isEmpty()) {
      verdict = {
        status: "balanced",
        title: "RESULT: BALANCED",
        desc: "Every opening bracket was matched in proper LIFO order and the stack is empty."
      };
      logs.push({ cls: "log-pop", text: "Scan complete -> isEmpty() == true -> BALANCED." });
    } else {
      var unclosed = stack.peek();
      verdict = {
        status: "unbalanced",
        title: "RESULT: NOT BALANCED",
        desc: "Unclosed opening bracket '" + unclosed.ch + "' (from index " + unclosed.index + ") remained in the stack."
      };
      logs.push({
        cls: "log-err",
        text: "Scan complete -> Stack not empty (" + stack.size() + " unclosed) -> NOT BALANCED."
      });
    }
    render();
    return;
  }

  var ch = expression.charAt(cursor);

  if (OPEN_BRACKETS[ch]) {
    stack.push({ ch: ch, index: cursor });
    cellStates[cursor] = "open";
    logs.push({ cls: "log-push", text: "[i=" + cursor + "] Read '" + ch + "' -> push('" + ch + "')" });
    cursor++;
  } else if (CLOSE_BRACKETS[ch]) {
    if (stack.isEmpty()) {
      cellStates[cursor] = "error";
      finished = true;
      stopAutoPlay();
      verdict = {
        status: "unbalanced",
        title: "RESULT: NOT BALANCED (STACK UNDERFLOW)",
        desc: "Closing bracket '" + ch + "' at index " + cursor + " has no matching opening bracket on the stack."
      };
      logs.push({
        cls: "log-err",
        text: "[i=" + cursor + "] Read '" + ch + "' -> Stack is EMPTY! Underflow -> NOT BALANCED."
      });
    } else {
      var topItem = stack.pop();
      if (topItem.ch === MATCH_MAP[ch]) {
        cellStates[topItem.index] = "match";
        cellStates[cursor] = "match";
        logs.push({
          cls: "log-pop",
          text: "[i=" + cursor + "] Read '" + ch + "' -> pop('" + topItem.ch + "') from i=" + topItem.index + " -> Match!"
        });
        cursor++;
      } else {
        cellStates[topItem.index] = "error";
        cellStates[cursor] = "error";
        finished = true;
        stopAutoPlay();
        verdict = {
          status: "unbalanced",
          title: "RESULT: NOT BALANCED (MISMATCH)",
          desc: "Expected closing partner for '" + topItem.ch + "' (index " + topItem.index + "), but found '" + ch + "' at index " + cursor + "."
        };
        logs.push({
          cls: "log-err",
          text: "[i=" + cursor + "] Read '" + ch + "' != top '" + topItem.ch + "' -> Mismatch -> NOT BALANCED."
        });
      }
    }
  } else {
    cellStates[cursor] = "ignore";
    var displayChar = ch === " " ? "SPACE" : "'" + ch + "'";
    logs.push({ cls: "", text: "[i=" + cursor + "] Read " + displayChar + " -> Ignored (non-bracket)" });
    cursor++;
  }

  // Auto-finalize right after last character is processed
  if (!finished && cursor >= expression.length) {
    stepForward();
    return;
  }

  render();
}

function checkAllInstant() {
  resetState();
  while (!finished) {
    stepForward();
  }
}

function toggleAutoPlay() {
  if (autoTimer !== null) {
    stopAutoPlay();
    return;
  }
  if (finished) {
    resetState();
  }
  btnAuto.textContent = "Pause";
  autoTimer = setInterval(function () {
    if (finished) {
      stopAutoPlay();
    } else {
      stepForward();
    }
  }, 420);
}

function render() {
  // 1. Render Character Tape
  charTape.innerHTML = "";
  if (expression.length === 0) {
    charTape.innerHTML = '<div class="stack-empty-msg">Empty input string</div>';
  } else {
    for (var i = 0; i < expression.length; i++) {
      var cell = document.createElement("div");
      cell.className = "char-cell";

      var st = cellStates[i];
      if (st === "open") cell.className += " cell-open";
      else if (st === "match") cell.className += " cell-match";
      else if (st === "error") cell.className += " cell-error";
      else if (st === "ignore") cell.className += " cell-ignore";

      if (!finished && i === cursor) {
        cell.className += " cell-active";
      }

      var symSpan = document.createElement("span");
      symSpan.className = "char-sym";
      symSpan.textContent = expression.charAt(i) === " " ? "␣" : expression.charAt(i);

      var idxSpan = document.createElement("span");
      idxSpan.className = "char-idx";
      idxSpan.textContent = i;

      cell.appendChild(symSpan);
      cell.appendChild(idxSpan);
      charTape.appendChild(cell);
    }
  }

  cursorBadge.textContent = "Index: " + Math.min(cursor, expression.length) + " / " + expression.length;

  // 2. Render Stack Panel
  stackSizeBadge.textContent = "Size: " + stack.size();
  var topEl = stack.peek();
  peekVal.textContent = topEl ? "'" + topEl.ch + "' (i=" + topEl.index + ")" : "EMPTY";
  emptyVal.textContent = stack.isEmpty() ? "true" : "false";

  stackContainer.innerHTML = "";
  if (stack.isEmpty()) {
    stackContainer.innerHTML = '<div class="stack-empty-msg">Stack is empty (top = -1)</div>';
  } else {
    for (var idx = 0; idx < stack.items.length; idx++) {
      var item = stack.items[idx];
      var slot = document.createElement("div");
      slot.className = "stack-slot";
      var isTop = idx === stack.items.length - 1;
      if (isTop) slot.className += " slot-top";

      var leftSpan = document.createElement("span");
      leftSpan.className = "slot-char";
      leftSpan.textContent = item.ch;

      var rightSpan = document.createElement("span");
      rightSpan.className = "slot-meta";
      rightSpan.textContent = isTop ? "opened @ i=" + item.index + " [TOP]" : "opened @ i=" + item.index;

      slot.appendChild(leftSpan);
      slot.appendChild(rightSpan);
      stackContainer.appendChild(slot);
    }
  }

  // 3. Render Verdict Box
  verdictBox.className = "verdict-box";
  if (verdict.status === "balanced") verdictBox.className += " verdict-balanced";
  else if (verdict.status === "unbalanced") verdictBox.className += " verdict-unbalanced";
  else verdictBox.className += " verdict-pending";

  verdictTitle.textContent = verdict.title;
  verdictDesc.textContent = verdict.desc;

  // 4. Render Trace Log
  traceLog.innerHTML = "";
  if (logs.length === 0) {
    traceLog.innerHTML = "<li>Waiting for user action...</li>";
  } else {
    for (var j = 0; j < logs.length; j++) {
      var entry = logs[j];
      var li = document.createElement("li");
      if (entry.cls) li.className = entry.cls;
      li.textContent = entry.text;
      traceLog.appendChild(li);
    }
    traceLog.scrollTop = traceLog.scrollHeight;
  }

  btnStep.disabled = finished;
}

function getQueryParam(name) {
  var search = window.location.search.substring(1);
  if (!search) return null;
  var pairs = search.split("&");
  for (var i = 0; i < pairs.length; i++) {
    var kv = pairs[i].split("=");
    if (decodeURIComponent(kv[0]) === name) {
      return decodeURIComponent(kv[1] || "");
    }
  }
  return null;
}

// Event Listeners
var chips = document.querySelectorAll(".preset-chip");
for (var c = 0; c < chips.length; c++) {
  (function (chip) {
    chip.addEventListener("click", function () {
      var key = chip.getAttribute("data-preset");
      if (PRESETS[key]) {
        exprInput.value = PRESETS[key];
        resetState();
      }
    });
  })(chips[c]);
}

exprInput.addEventListener("input", function () {
  resetState();
});

btnCheckAll.addEventListener("click", checkAllInstant);
btnStep.addEventListener("click", stepForward);
btnAuto.addEventListener("click", toggleAutoPlay);
btnReset.addEventListener("click", resetState);

window.addEventListener("DOMContentLoaded", function () {
  var preset = getQueryParam("preset");
  var mode = getQueryParam("mode");
  var steps = parseInt(getQueryParam("steps"), 10);

  if (preset && PRESETS[preset]) {
    exprInput.value = PRESETS[preset];
  }
  resetState();

  if (mode === "instant") {
    checkAllInstant();
  } else if (!isNaN(steps) && steps > 0) {
    for (var s = 0; s < steps && !finished; s++) {
      stepForward();
    }
  }
});
