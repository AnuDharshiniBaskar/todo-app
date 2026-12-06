// State: all tasks live in this one array
let tasks = load();
let filter = "all";

const list = document.getElementById("list");
const form = document.getElementById("form");
const input = document.getElementById("text");
const errorMsg = document.getElementById("error");
const emptyMsg = document.getElementById("empty");
const countEl = document.getElementById("count");
const clearBtn = document.getElementById("clear");
const filterBtns = document.querySelectorAll("[data-filter]");

// Read tasks from localStorage. Bad or corrupted data gives an empty list.
function load() {
  try {
    const data = JSON.parse(localStorage.getItem("tasks"));
    if (!Array.isArray(data)) return [];
    return data.filter(function (t) {
      return t && typeof t.id === "number" && typeof t.text === "string";
    }).map(function (t) {
      return { id: t.id, text: t.text, done: t.done === true };
    });
  } catch (e) {
    return [];
  }
}

// Write tasks to localStorage as a JSON string
function save() {
  try {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  } catch (e) {
    // Storage full or blocked: the app still works for this visit
  }
}

// Rebuild the whole list from the tasks array
function render() {
  list.innerHTML = "";

  const visible = tasks.filter(function (t) {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  visible.forEach(function (t) {
    const li = document.createElement("li");
    li.dataset.id = t.id;
    if (t.done) li.className = "done";

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = t.done;
    check.dataset.action = "toggle";
    check.setAttribute("aria-label", "Mark as done: " + t.text);

    const label = document.createElement("span");
    label.textContent = t.text; // textContent keeps user text safe

    const del = document.createElement("button");
    del.type = "button";
    del.className = "delete";
    del.textContent = "Delete";
    del.dataset.action = "delete";

    li.append(check, label, del);
    list.append(li);
  });

  const left = tasks.filter(function (t) { return !t.done; }).length;
  countEl.textContent = left + (left === 1 ? " task left" : " tasks left");
  emptyMsg.hidden = visible.length > 0;
  clearBtn.hidden = !tasks.some(function (t) { return t.done; });

  filterBtns.forEach(function (b) {
    const on = b.dataset.filter === filter;
    b.classList.toggle("active", on);
    b.setAttribute("aria-pressed", String(on));
  });
}

// Add a task (runs on the Add button and on the Enter key)
form.addEventListener("submit", function (e) {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) {
    errorMsg.hidden = false;
    input.focus();
    return;
  }
  errorMsg.hidden = true;
  tasks.push({ id: Date.now(), text: text, done: false });
  input.value = "";
  save();
  render();
});

input.addEventListener("input", function () { errorMsg.hidden = true; });

// One click listener for the whole list (event delegation)
list.addEventListener("click", function (e) {
  const action = e.target.dataset.action;
  if (!action) return;
  const id = Number(e.target.closest("li").dataset.id);

  if (action === "delete") {
    tasks = tasks.filter(function (t) { return t.id !== id; });
  }
  if (action === "toggle") {
    tasks.forEach(function (t) { if (t.id === id) t.done = !t.done; });
  }
  save();
  render();
});

filterBtns.forEach(function (b) {
  b.addEventListener("click", function () {
    filter = b.dataset.filter;
    render();
  });
});

clearBtn.addEventListener("click", function () {
  tasks = tasks.filter(function (t) { return !t.done; });
  save();
  render();
});

render();
