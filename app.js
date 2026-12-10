"use strict";

/**
 * Interactive To-Do List with LocalStorage
 * Maintains single-source-of-truth state in `tasks` ([{ id, text, done }])
 * and rebuilds the DOM from state on every update.
 */

const STORAGE_KEY = "tasks";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const formFeedback = document.getElementById("form-feedback");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const filterGroup = document.getElementById("filter-group");
const clearCompletedBtn = document.getElementById("clear-completed");
const emptyState = document.getElementById("empty-state");

let tasks = load();
let currentFilter = "all";
let lastGeneratedId = 0;

/**
 * Generate a unique positive numeric ID for each new task.
 */
function generateTaskId() {
  lastGeneratedId = Math.max(Date.now(), lastGeneratedId + 1);
  return lastGeneratedId;
}

/**
 * Load saved tasks from localStorage safely.
 * Returns an empty array if storage is missing, corrupted, or malformed.
 */
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item) =>
          item &&
          typeof item === "object" &&
          typeof item.text === "string" &&
          item.text.trim().length > 0
      )
      .map((item, index) => ({
        id: typeof item.id === "number" && Number.isFinite(item.id) ? item.id : index + 1,
        text: item.text.trim(),
        done: Boolean(item.done),
      }));
  } catch (err) {
    return [];
  }
}

/**
 * Persist the current tasks array as JSON in localStorage.
 */
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    // Ignore storage write errors in restricted browsing modes
  }
}

/**
 * Return the subset of tasks matching the active filter.
 */
function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.done);
  }
  if (currentFilter === "done") {
    return tasks.filter((task) => task.done);
  }
  return tasks;
}

/**
 * Rebuild the task list, counter, filter controls, and empty state from `tasks`.
 */
function render() {
  const visibleTasks = getFilteredTasks();
  const fragment = document.createDocumentFragment();

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.dataset.id = String(task.id);
    li.className = task.done ? "task-item done" : "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.done;
    checkbox.dataset.action = "toggle";
    checkbox.setAttribute(
      "aria-label",
      task.done ? `Mark "${task.text}" as active` : `Mark "${task.text}" as done`
    );

    const label = document.createElement("span");
    label.className = "task-text";
    label.textContent = task.text; // Safe against HTML/XSS injection

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.dataset.action = "delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);

    li.append(checkbox, label, deleteBtn);
    fragment.append(li);
  });

  taskList.replaceChildren(fragment);

  const remainingCount = tasks.filter((task) => !task.done).length;
  const completedCount = tasks.length - remainingCount;

  taskCount.textContent =
    remainingCount === 1 ? "1 task left" : `${remainingCount} tasks left`;

  clearCompletedBtn.disabled = completedCount === 0;
  clearCompletedBtn.textContent =
    completedCount > 0 ? `Clear completed (${completedCount})` : "Clear completed";

  filterGroup.querySelectorAll("[data-filter]").forEach((btn) => {
    const isSelected = btn.dataset.filter === currentFilter;
    btn.classList.toggle("is-active", isSelected);
    btn.setAttribute("aria-pressed", String(isSelected));
  });

  if (visibleTasks.length === 0) {
    emptyState.hidden = false;
    if (tasks.length === 0) {
      emptyState.textContent = "No tasks yet. Add your first task above to get started.";
    } else if (currentFilter === "active") {
      emptyState.textContent = "All tasks are completed! Switch to All or Done to view them.";
    } else {
      emptyState.textContent = "No completed tasks yet.";
    }
  } else {
    emptyState.hidden = true;
    emptyState.textContent = "";
  }
}

/* Add a new task on form submit (supports both button click and Enter key) */
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (!text) {
    formFeedback.textContent = "Please enter a task before adding.";
    taskInput.focus();
    return;
  }

  formFeedback.textContent = "";
  tasks.push({
    id: generateTaskId(),
    text,
    done: false,
  });

  taskInput.value = "";
  taskInput.focus();
  save();
  render();
});

/* Clear empty-input feedback as soon as the user types */
taskInput.addEventListener("input", () => {
  if (formFeedback.textContent) {
    formFeedback.textContent = "";
  }
});

/* Toggle completion or delete a task via event delegation on the list container */
taskList.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;

  const listItem = target.closest("li");
  if (!listItem) return;

  const id = Number(listItem.dataset.id);
  const action = target.dataset.action;

  if (action === "toggle") {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, done: !task.done } : task
    );
  } else if (action === "delete") {
    tasks = tasks.filter((task) => task.id !== id);
  } else {
    return;
  }

  save();
  render();
});

/* Switch between All, Active, and Done views via event delegation */
filterGroup.addEventListener("click", (event) => {
  const filterBtn = event.target.closest("[data-filter]");
  if (!filterBtn) return;

  currentFilter = filterBtn.dataset.filter;
  render();
});

/* Remove all completed tasks */
clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  save();
  render();
});

/* Initial render from loaded localStorage state */
render();
