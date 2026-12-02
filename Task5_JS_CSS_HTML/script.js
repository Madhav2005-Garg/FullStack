const TASKS_KEY = "focusboard_tasks";
const THEME_KEY = "focusboard_theme";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const prioritySelect = document.getElementById("priority-select");
const taskList = document.getElementById("task-list");
const taskCounter = document.getElementById("task-counter");
const filterBar = document.getElementById("filter-bar");
const themeToggle = document.getElementById("theme-toggle");
const clearCompletedButton = document.getElementById("clear-completed");

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(TASKS_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

function applyTheme(theme) {
  document.body.classList.toggle("dark-theme", theme === "dark");
  themeToggle.textContent = theme === "dark" ? "☀ Light Mode" : "🌙 Dark Mode";
}

function renderTasks() {
  taskList.replaceChildren();

  const visibleTasks = tasks.filter(task => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  if (visibleTasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = tasks.length === 0 ? "No tasks yet. Add your first task!" : "No tasks in this view.";
    taskList.appendChild(empty);
  }

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item priority-${task.priority}${task.completed ? " completed" : ""}`;

    const main = document.createElement("div");
    main.className = "task-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as ${task.completed ? "active" : "completed"}`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;
    text.title = "Double-click to edit";
    text.addEventListener("dblclick", () => editTask(text, task));

    main.append(checkbox, text);

    const badge = document.createElement("span");
    badge.className = `priority-badge ${task.priority}`;
    badge.textContent = task.priority;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    item.append(main, badge, deleteButton);
    taskList.appendChild(item);
  });

  const left = tasks.filter(task => !task.completed).length;
  taskCounter.textContent = `${left} ${left === 1 ? "task" : "tasks"} remaining`;
}

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

function editTask(textElement, task) {
  if (task.completed) return;

  const input = document.createElement("input");
  input.className = "edit-input";
  input.type = "text";
  input.value = task.text;
  textElement.replaceWith(input);
  input.focus();
  input.select();

  let finished = false;
  function finish(save) {
    if (finished) return;
    finished = true;
    const newText = input.value.trim();
    if (save && newText) {
      tasks = tasks.map(item => item.id === task.id ? { ...item, text: newText } : item);
      saveTasks();
    }
    renderTasks();
  }

  input.addEventListener("keydown", event => {
    if (event.key === "Enter") finish(true);
    if (event.key === "Escape") finish(false);
  });
  input.addEventListener("blur", () => finish(true));
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({
    id: Date.now(),
    text,
    priority: prioritySelect.value,
    completed: false
  });

  saveTasks();
  taskForm.reset();
  prioritySelect.value = "medium";
  taskInput.focus();
  renderTasks();
});

filterBar.addEventListener("click", event => {
  const button = event.target.closest(".filter-btn");
  if (!button) return;

  currentFilter = button.dataset.filter;
  filterBar.querySelectorAll(".filter-btn").forEach(btn => {
    btn.classList.toggle("active", btn === button);
  });
  renderTasks();
});

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("dark-theme") ? "light" : "dark";
  applyTheme(nextTheme);
  saveTheme(nextTheme);
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

applyTheme(localStorage.getItem(THEME_KEY) || "light");
renderTasks();
