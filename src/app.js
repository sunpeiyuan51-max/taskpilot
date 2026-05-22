const STORAGE_KEY = "taskpilot-board";

const defaultTasks = [
  {
    id: crypto.randomUUID(),
    title: "Draft project README",
    description: "Explain the purpose, features, setup steps, and GitHub Pages deployment.",
    priority: "High",
    due: "",
    status: "todo"
  },
  {
    id: crypto.randomUUID(),
    title: "Polish responsive layout",
    description: "Check the board on mobile and desktop widths.",
    priority: "Medium",
    due: "",
    status: "doing"
  },
  {
    id: crypto.randomUUID(),
    title: "Export sample board",
    description: "Use JSON export as a quick backup before publishing.",
    priority: "Low",
    due: "",
    status: "done"
  }
];

const state = {
  tasks: loadTasks(),
  search: "",
  priority: "All"
};

const form = document.querySelector("#taskForm");
const titleInput = document.querySelector("#titleInput");
const descriptionInput = document.querySelector("#descriptionInput");
const priorityInput = document.querySelector("#priorityInput");
const dueInput = document.querySelector("#dueInput");
const statusInput = document.querySelector("#statusInput");
const searchInput = document.querySelector("#searchInput");
const filterInput = document.querySelector("#filterInput");
const exportButton = document.querySelector("#exportButton");
const importInput = document.querySelector("#importInput");
const taskTemplate = document.querySelector("#taskTemplate");
const lists = Array.from(document.querySelectorAll("[data-list]"));

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return defaultTasks;
  }

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : defaultTasks;
  } catch {
    return defaultTasks;
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

function createTaskElement(task) {
  const fragment = taskTemplate.content.cloneNode(true);
  const card = fragment.querySelector(".task-card");
  const priority = fragment.querySelector(".priority");
  const title = fragment.querySelector("h3");
  const description = fragment.querySelector(".description");
  const due = fragment.querySelector(".due");
  const statusSelect = fragment.querySelector(".status-select");
  const deleteButton = fragment.querySelector(".delete-button");

  card.dataset.id = task.id;
  priority.textContent = task.priority;
  priority.classList.toggle("high", task.priority === "High");
  priority.classList.toggle("low", task.priority === "Low");
  title.textContent = task.title;
  description.textContent = task.description || "No description";
  due.textContent = task.due ? `Due ${task.due}` : "No due date";
  statusSelect.value = task.status;

  card.addEventListener("dragstart", (event) => {
    card.classList.add("dragging");
    event.dataTransfer.setData("text/plain", task.id);
  });

  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
  });

  statusSelect.addEventListener("change", () => {
    updateTask(task.id, { status: statusSelect.value });
  });

  deleteButton.addEventListener("click", () => {
    state.tasks = state.tasks.filter((item) => item.id !== task.id);
    saveTasks();
    render();
  });

  return fragment;
}

function updateTask(id, patch) {
  state.tasks = state.tasks.map((task) => (task.id === id ? { ...task, ...patch } : task));
  saveTasks();
  render();
}

function getVisibleTasks() {
  const term = state.search.trim().toLowerCase();

  return state.tasks.filter((task) => {
    const matchesPriority = state.priority === "All" || task.priority === state.priority;
    const searchable = `${task.title} ${task.description}`.toLowerCase();
    const matchesSearch = !term || searchable.includes(term);
    return matchesPriority && matchesSearch;
  });
}

function render() {
  const visibleTasks = getVisibleTasks();

  lists.forEach((list) => {
    const status = list.dataset.list;
    const tasks = visibleTasks.filter((task) => task.status === status);
    list.replaceChildren();

    tasks.forEach((task) => {
      list.append(createTaskElement(task));
    });

    if (tasks.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No tasks here";
      list.append(empty);
    }

    document.querySelector(`[data-count="${status}"]`).textContent = tasks.length;
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const task = {
    id: crypto.randomUUID(),
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    priority: priorityInput.value,
    due: dueInput.value,
    status: statusInput.value
  };

  if (!task.title) {
    return;
  }

  state.tasks.unshift(task);
  saveTasks();
  form.reset();
  priorityInput.value = "Medium";
  statusInput.value = "todo";
  titleInput.focus();
  render();
});

searchInput.addEventListener("input", () => {
  state.search = searchInput.value;
  render();
});

filterInput.addEventListener("change", () => {
  state.priority = filterInput.value;
  render();
});

lists.forEach((list) => {
  list.addEventListener("dragover", (event) => {
    event.preventDefault();
    list.classList.add("is-over");
  });

  list.addEventListener("dragleave", () => {
    list.classList.remove("is-over");
  });

  list.addEventListener("drop", (event) => {
    event.preventDefault();
    list.classList.remove("is-over");
    const id = event.dataTransfer.getData("text/plain");
    updateTask(id, { status: list.dataset.list });
  });
});

exportButton.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state.tasks, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "taskpilot-board.json";
  link.click();
  URL.revokeObjectURL(url);
});

importInput.addEventListener("change", async () => {
  const [file] = importInput.files;

  if (!file) {
    return;
  }

  try {
    const imported = JSON.parse(await file.text());
    if (!Array.isArray(imported)) {
      throw new Error("Invalid board file");
    }

    state.tasks = imported.map((task) => ({
      id: task.id || crypto.randomUUID(),
      title: String(task.title || "Untitled task"),
      description: String(task.description || ""),
      priority: ["High", "Medium", "Low"].includes(task.priority) ? task.priority : "Medium",
      due: String(task.due || ""),
      status: ["todo", "doing", "done"].includes(task.status) ? task.status : "todo"
    }));
    saveTasks();
    render();
  } catch {
    alert("Import failed. Please choose a valid TaskPilot JSON file.");
  } finally {
    importInput.value = "";
  }
});

render();
