const instructions = [
  { op: "LDA", title: "Load a number", description: "Put a number in A", group: "data", icon: "A", kind: "value", words: ["Load", "into A"] },
  { op: "LDB", title: "Load another number", description: "Put a number in B", group: "data", icon: "B", kind: "value", words: ["Load", "into B"] },
  { op: "ADD", title: "Add numbers", description: "Add B to A", group: "math", icon: "+", words: ["Add B to A"] },
  { op: "SUB", title: "Subtract numbers", description: "Subtract B from A", group: "math", icon: "−", words: ["Subtract B from A"] },
  { op: "MUL", title: "Multiply numbers", description: "Multiply A by B", group: "math", icon: "×", words: ["Multiply A by B"] },
  { op: "DIV", title: "Divide numbers", description: "Divide A by B", group: "math", icon: "÷", words: ["Divide A by B"] },
  { op: "AND", title: "Match bits (AND)", description: "Keep bits set in both", group: "math", icon: "&", words: ["AND A with B"] },
  { op: "OR", title: "Combine bits (OR)", description: "Keep bits set in either", group: "math", icon: "|", words: ["OR A with B"] },
  { op: "XOR", title: "Compare bits (XOR)", description: "Keep bits that differ", group: "math", icon: "⊕", words: ["XOR A with B"] },
  { op: "NOT", title: "Flip bits", description: "Flip every bit in A", group: "math", icon: "¬", words: ["Flip bits in A"] },
  { op: "SHL", title: "Shift bits left", description: "Double A", group: "math", icon: "⇤", words: ["Shift A left"] },
  { op: "SHR", title: "Shift bits right", description: "Halve A", group: "math", icon: "⇥", words: ["Shift A right"] },
  { op: "INC", title: "Add one", description: "Increase A by one", group: "math", icon: "↑", words: ["Add one to A"] },
  { op: "DEC", title: "Subtract one", description: "Decrease A by one", group: "math", icon: "↓", words: ["Subtract one from A"] },
  { op: "CMP", title: "Check if equal", description: "Compare A and B", group: "control", icon: "=", words: ["Check if A equals B"] },
  { op: "JZ", title: "If the answer is zero", description: "Jump to another block", group: "control", icon: "↳", kind: "jump", words: ["If the answer is zero, jump to"] },
  { op: "JMP", title: "Jump to a block", description: "Go to another block", group: "control", icon: "↪", kind: "jump", words: ["Jump to"] },
  { op: "HLT", title: "Stop program", description: "Finish running", group: "control", icon: "■", words: ["Stop the program"] },
  { op: "STA", title: "Save A to memory", description: "Store A at memory address", group: "memory", icon: "↓", kind: "address", words: ["Save A to memory"] },
  { op: "LDM", title: "Load from memory", description: "Load memory into A", group: "memory", icon: "↑", kind: "address", words: ["Load from memory"] },
  { op: "STM", title: "Save B to memory", description: "Store B at memory address", group: "memory", icon: "↓", kind: "address", words: ["Save B to memory"] },
  { op: "SEI", title: "Enable interrupts", description: "Allow VM interrupts", group: "control", icon: "!", words: ["Enable interrupts"] },
  { op: "CLI", title: "Disable interrupts", description: "Ignore VM interrupts", group: "control", icon: "×", words: ["Disable interrupts"] },
  { op: "SWAP", title: "Swap A and B", description: "Switch the two numbers", group: "data", icon: "⇄", words: ["Swap A and B"] },
  { op: "NOP", title: "Do nothing", description: "Use one VM cycle", group: "control", icon: "·", words: ["Do nothing"] },
];

const opcodes = { HLT: 0x00, LDA: 0x01, LDB: 0x02, ADD: 0x03, SUB: 0x04, CMP: 0x05, JZ: 0x06, JMP: 0x07, SEI: 0x08, CLI: 0x09, MUL: 0x0a, DIV: 0x0b, AND: 0x0c, OR: 0x0d, XOR: 0x0e, NOT: 0x0f, SHL: 0x10, SHR: 0x11, STA: 0x12, LDM: 0x13, STM: 0x14, INC: 0x15, DEC: 0x16, SWAP: 0x17, NOP: 0x18 };
const operandOps = new Set(["LDA", "LDB", "JZ", "JMP", "STA", "LDM", "STM"]);
const state = { blocks: [], output: "assembly", lastRun: null, dragId: null };
const $ = (selector) => document.querySelector(selector);
const workspace = $("#workspace");
const storageKey = "nebulablock-project-v1";

function makeBlock(op, value) {
  const instruction = instructions.find((entry) => entry.op === op);
  const block = { id: crypto.randomUUID(), op };
  if (instruction.kind === "value") block.value = value ?? (op === "LDA" ? 40 : 2);
  if (instruction.kind === "address") block.value = value ?? 240;
  if (instruction.kind === "jump") block.target = value ?? "";
  return block;
}

function addBlock(op) {
  state.blocks.push(makeBlock(op));
  render();
}

function renderLibrary(filter = "") {
  const list = $("#library-list");
  list.replaceChildren();
  const matches = instructions.filter((instruction) => `${instruction.title} ${instruction.description} ${instruction.op}`.toLowerCase().includes(filter.toLowerCase()));
  for (const instruction of matches) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "library-item";
    button.dataset.group = instruction.group;
    button.innerHTML = `<span class="block-icon">${instruction.icon}</span><span><strong>${instruction.title}</strong><small>${instruction.description}</small></span><span class="plus">+</span>`;
    button.addEventListener("click", () => addBlock(instruction.op));
    list.append(button);
  }
}

function displayBlockText(block, index) {
  if (block.op === "LDA") return `Load <input type="number" min="0" max="255" value="${block.value}" aria-label="Number to load into A"> into A`;
  if (block.op === "LDB") return `Load <input type="number" min="0" max="255" value="${block.value}" aria-label="Number to load into B"> into B`;
  if (["STA", "LDM", "STM"].includes(block.op)) {
    const verb = block.op === "STA" ? "Save A to" : block.op === "STM" ? "Save B to" : "Load from";
    return `${verb} memory address <input type="number" min="0" max="255" value="${block.value}" aria-label="Memory address">`;
  }
  if (block.op === "JZ" || block.op === "JMP") {
    const options = state.blocks.map((item, i) => `<option value="${item.id}" ${item.id === block.target ? "selected" : ""}>Block ${i + 1} · ${instructions.find((entry) => entry.op === item.op).title}</option>`).join("");
    return `${block.op === "JZ" ? "If A is zero, go to" : "Go to"} <select aria-label="Jump destination"><option value="">Choose a block</option>${options}</select>`;
  }
  return instructions.find((entry) => entry.op === block.op).words[0];
}

function renderWorkspace() {
  workspace.replaceChildren();
  if (!state.blocks.length) {
    const empty = document.createElement("div");
    empty.className = "workspace-empty";
    empty.innerHTML = "<span>＋</span><strong>Your workspace is ready</strong><p>Click a block from the library to get started.</p>";
    workspace.append(empty);
    return;
  }
  const stack = document.createElement("div");
  stack.className = "block-stack";
  state.blocks.forEach((block, index) => {
    const instruction = instructions.find((entry) => entry.op === block.op);
    const card = document.createElement("article");
    card.className = "block-card";
    card.draggable = true;
    card.dataset.id = block.id;
    card.dataset.group = instruction.group;
    card.innerHTML = `<span class="drag-handle" title="Drag to reorder" aria-hidden="true">⠿</span><span class="block-icon">${instruction.icon}</span><div class="block-content"><strong>${index + 1}.</strong>${displayBlockText(block, index)}</div><button class="block-delete" type="button" aria-label="Remove ${instruction.title}">×</button>`;
    card.querySelectorAll("input").forEach((input) => input.addEventListener("input", () => {
      const value = Number(input.value);
      block.value = Number.isFinite(value) ? Math.trunc(Math.min(255, Math.max(0, value))) : 0;
      state.lastRun = null;
      saveProject();
      updateOutput();
    }));
    card.querySelector("select")?.addEventListener("change", (event) => {
      block.target = event.target.value;
      state.lastRun = null;
      saveProject();
      updateOutput();
    });
    card.querySelector(".block-delete").addEventListener("click", () => {
      state.blocks = state.blocks.filter((item) => item.id !== block.id);
      if (state.blocks.some((item) => item.target === block.id)) {
        state.blocks.forEach((item) => { if (item.target === block.id) item.target = ""; });
      }
      render();
    });
    card.addEventListener("dragstart", (event) => {
      state.dragId = block.id;
      card.classList.add("dragging");
      event.dataTransfer.effectAllowed = "move";
    });
    card.addEventListener("dragend", () => {
      state.dragId = null;
      card.classList.remove("dragging");
      stack.querySelectorAll(".drop-target").forEach((item) => item.classList.remove("drop-target"));
    });
    card.addEventListener("dragover", (event) => { event.preventDefault(); card.classList.add("drop-target"); });
    card.addEventListener("dragleave", () => card.classList.remove("drop-target"));
    card.addEventListener("drop", (event) => {
      event.preventDefault();
      const from = state.blocks.findIndex((item) => item.id === state.dragId);
      const to = state.blocks.findIndex((item) => item.id === block.id);
      if (from < 0 || to < 0 || from === to) return;
      const [moved] = state.blocks.splice(from, 1);
      state.blocks.splice(to, 0, moved);
      render();
    });
    stack.append(card);
    if (index < state.blocks.length - 1) {
      const connector = document.createElement("span");
      connector.className = "block-connector";
      stack.append(connector);
    }
  });
  workspace.append(stack);
}

function compile() {
  const positions = new Map();
  let address = 0;
  state.blocks.forEach((block) => { positions.set(block.id, address); address += operandOps.has(block.op) ? 2 : 1; });
  const code = [];
  const lines = [];
  const errors = [];
  state.blocks.forEach((block, index) => {
    const pc = positions.get(block.id);
    let operand;
    if (block.op === "JMP" || block.op === "JZ") {
      if (!block.target || !positions.has(block.target)) errors.push(`Block ${index + 1}: choose a destination for this jump.`);
      operand = positions.get(block.target) ?? 0;
    } else {
      operand = block.value;
    }
    const line = operandOps.has(block.op) ? `${block.op} ${operand}` : block.op;
    lines.push(`${String(index + 1).padStart(2, "0")}  ${line}`);
    code.push(opcodes[block.op]);
    if (operandOps.has(block.op)) code.push(operand);
  });
  if (code.length > 256) errors.push(`Program is ${code.length} bytes; NebulaVM supports at most 256.`);
  return { code, lines, errors, byteLength: code.length };
}

function updateOutput() {
  const result = compile();
  $("#block-count").textContent = String(state.blocks.length);
  $("#byte-count").textContent = String(result.byteLength);
  $("#code-view").textContent = state.output === "assembly"
    ? (result.lines.join("\n") || "; Add a block to see your program")
    : (result.code.map((byte, index) => `${index.toString(16).padStart(2, "0").toUpperCase()}  ${byte.toString(16).padStart(2, "0").toUpperCase()}`).join("\n") || "; No bytes yet");
  if (state.lastRun) renderResult(state.lastRun);
  else renderResult(null, result.errors[0]);
}

function renderResult(run, error) {
  const result = $("#run-result");
  result.replaceChildren();
  const box = document.createElement("div");
  if (error) {
    box.className = "result-warning";
    box.innerHTML = `<span>!</span><div><strong>Needs a quick fix</strong><p>${error}</p></div>`;
  } else if (run) {
    box.className = run.halted ? "result-success" : "result-warning";
    box.innerHTML = `<span>${run.halted ? "✓" : "↻"}</span><div><strong>${run.halted ? "Program finished" : "Cycle limit reached"}</strong><p>${run.cycles} VM cycles · Memory 240: ${run.memory[240].toString(16).padStart(2, "0").toUpperCase()}</p></div>`;
    $("#register-a").textContent = run.a.toString(16).padStart(2, "0").toUpperCase();
    $("#register-b").textContent = run.b.toString(16).padStart(2, "0").toUpperCase();
    $("#register-pc").textContent = run.pc.toString(16).padStart(2, "0").toUpperCase();
    $("#register-zf").textContent = String(run.zf);
  } else {
    box.className = "result-placeholder";
    box.innerHTML = "<span>◉</span><div><strong>Ready when you are</strong><p>Run your program to see what happens.</p></div>";
    for (const id of ["register-a", "register-b", "register-pc"]) $(`#${id}`).textContent = "00";
    $("#register-zf").textContent = "0";
  }
  result.append(box);
}

function execute() {
  const program = compile();
  if (program.errors.length) { state.lastRun = null; updateOutput(); return; }
  const memory = new Uint8Array(256);
  memory.set(program.code);
  const registers = { a: 0, b: 0, pc: 0, zf: 0, cf: 0 };
  let halted = false;
  let cycles = 0;
  while (!halted && cycles < 1000) {
    const op = memory[registers.pc++];
    const operand = () => memory[registers.pc++];
    const setA = (value) => { registers.a = value & 0xff; registers.zf = registers.a === 0 ? 1 : 0; };
    switch (op) {
      case 0x00: halted = true; break;
      case 0x01: setA(operand()); break;
      case 0x02: registers.b = operand(); registers.zf = registers.b === 0 ? 1 : 0; break;
      case 0x03: registers.cf = registers.a + registers.b > 255 ? 1 : 0; setA(registers.a + registers.b); break;
      case 0x04: registers.cf = registers.a - registers.b < 0 ? 1 : 0; setA(registers.a - registers.b); break;
      case 0x05: registers.cf = registers.a - registers.b < 0 ? 1 : 0; registers.zf = ((registers.a - registers.b) & 0xff) === 0 ? 1 : 0; break;
      case 0x06: { const target = operand(); if (registers.zf) registers.pc = target; break; }
      case 0x07: registers.pc = operand(); break;
      case 0x08: case 0x09: break;
      case 0x0a: registers.cf = registers.a * registers.b > 255 ? 1 : 0; setA(registers.a * registers.b); break;
      case 0x0b: if (registers.b) setA(Math.floor(registers.a / registers.b)); break;
      case 0x0c: setA(registers.a & registers.b); break;
      case 0x0d: setA(registers.a | registers.b); break;
      case 0x0e: setA(registers.a ^ registers.b); break;
      case 0x0f: setA(~registers.a); break;
      case 0x10: registers.cf = registers.a & 0x80 ? 1 : 0; setA(registers.a << 1); break;
      case 0x11: registers.cf = registers.a & 1; setA(registers.a >> 1); break;
      case 0x12: memory[operand()] = registers.a; break;
      case 0x13: setA(memory[operand()]); break;
      case 0x14: memory[operand()] = registers.b; break;
      case 0x15: registers.cf = registers.a === 255 ? 1 : 0; setA(registers.a + 1); break;
      case 0x16: registers.cf = registers.a === 0 ? 1 : 0; setA(registers.a - 1); break;
      case 0x17: [registers.a, registers.b] = [registers.b, registers.a]; break;
      case 0x18: break;
      default: break;
    }
    cycles++;
  }
  state.lastRun = { ...registers, halted, cycles, memory };
  updateOutput();
}

function render() {
  renderWorkspace();
  updateOutput();
  saveProject();
}

function saveProject() {
  const status = $("#save-state");
  try {
    localStorage.setItem(storageKey, JSON.stringify(state.blocks));
    status.innerHTML = "<i></i> Saved in this browser";
  } catch (error) {
    status.textContent = `Could not save: ${error instanceof Error ? error.message : String(error)}`;
  }
}

$("#block-search").addEventListener("input", (event) => renderLibrary(event.target.value));
$("#run-button").addEventListener("click", execute);
$("#clear-button").addEventListener("click", () => { state.blocks = []; state.lastRun = null; render(); });
$("#add-button").addEventListener("click", () => addBlock("LDA"));
$("#add-first-button").addEventListener("click", () => addBlock("LDA"));
$("#reset-button").addEventListener("click", () => {
  state.blocks = [makeBlock("LDA", 40), makeBlock("LDB", 2), makeBlock("ADD"), makeBlock("STA", 240), makeBlock("HLT")];
  state.lastRun = null;
  render();
});
$("#assembly-tab").addEventListener("click", () => {
  state.output = "assembly";
  $("#assembly-tab").classList.add("active");
  $("#assembly-tab").setAttribute("aria-selected", "true");
  $("#binary-tab").classList.remove("active");
  $("#binary-tab").setAttribute("aria-selected", "false");
  updateOutput();
});
$("#binary-tab").addEventListener("click", () => {
  state.output = "binary";
  $("#binary-tab").classList.add("active");
  $("#binary-tab").setAttribute("aria-selected", "true");
  $("#assembly-tab").classList.remove("active");
  $("#assembly-tab").setAttribute("aria-selected", "false");
  updateOutput();
});

renderLibrary();
$("#library-list").closest(".library-panel").querySelector(".count-pill").textContent = String(instructions.length);
let loadedProject = false;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
  if (Array.isArray(saved) && saved.every((block) => block && typeof block.id === "string" && instructions.some((instruction) => instruction.op === block.op))) {
    state.blocks = saved;
    loadedProject = true;
  }
} catch (error) {
  $("#save-state").textContent = `Could not load saved project: ${error instanceof Error ? error.message : String(error)}`;
}
if (!loadedProject) state.blocks = [makeBlock("LDA", 40), makeBlock("LDB", 2), makeBlock("ADD"), makeBlock("STA", 240), makeBlock("HLT")];
render();
