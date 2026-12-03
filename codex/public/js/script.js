"use strict";

const storageKey = "tasklite.tasks.v1";
const taskForm = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const filters = document.getElementById("filters");
const filterButtons = filters.querySelectorAll("button[data-filter]");
const taskList = document.getElementById("task-list");
const taskTemplate = document.getElementById("task-template");
const emptyState = document.getElementById("empty-state");
const emptyTitle = document.getElementById("empty-title");
const emptyDescription = document.getElementById("empty-description");
const totalCount = document.getElementById("total-count");
const pendingCount = document.getElementById("pending-count");
const completedCount = document.getElementById("completed-count");
const progressRing = document.getElementById("progress-ring");
const progressValue = document.getElementById("progress-value");
const progressCaption = document.getElementById("progress-caption");
const storageStatus = document.getElementById("storage-status");
const storageLabel = document.getElementById("storage-label");
const feedback = document.getElementById("feedback");

const emptyMessages = {
  all: ["Nenhuma tarefa ainda", "Adicione sua primeira tarefa no campo acima."],
  pending: ["Nenhuma tarefa pendente", "As tarefas a fazer aparecem aqui."],
  completed: ["Nenhuma tarefa concluída", "Marque uma tarefa como concluída para vê-la aqui."],
};

let activeFilter = "all";
let feedbackTimer;
let tasks = loadTasks();

function setStorageStatus(message, hasError = false) {
  storageStatus.classList.toggle("has-error", hasError);
  if (storageLabel.textContent !== message) {
    storageLabel.textContent = message;
  }
}

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(storageKey) ?? "[]");

    if (!Array.isArray(savedTasks)) {
      throw new TypeError("A lista armazenada deve ser um array.");
    }

    const validTasks = savedTasks.filter((task) => (
      task && typeof task.id === "string" && typeof task.title === "string" &&
      task.title.trim() && typeof task.completed === "boolean"
    ));

    if (validTasks.length === savedTasks.length) {
      setStorageStatus("Salvo neste navegador");
    } else {
      setStorageStatus("Algumas tarefas não puderam ser lidas", true);
    }

    return validTasks;
  } catch {
    setStorageStatus("Não foi possível ler as tarefas salvas", true);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    setStorageStatus("Salvo neste navegador");
  } catch {
    setStorageStatus("Falha ao salvar alterações", true);
  }
}

function showFeedback(message, tone = "success") {
  window.clearTimeout(feedbackTimer);
  feedback.dataset.tone = tone;
  feedback.textContent = message;
  feedback.classList.add("is-visible");

  feedbackTimer = window.setTimeout(() => {
    feedback.classList.remove("is-visible");
  }, 3000);
}

function renderToday() {
  const todayElement = document.getElementById("today");
  const today = new Date();
  const dateText = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(today);
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  todayElement.dateTime = `${today.getFullYear()}-${month}-${day}`;
  todayElement.textContent = dateText.charAt(0).toUpperCase() + dateText.slice(1);
}

function renderSummary() {
  const completed = tasks.filter((task) => task.completed).length;
  const total = tasks.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  totalCount.textContent = total;
  pendingCount.textContent = total - completed;
  completedCount.textContent = completed;
  progressCaption.textContent = `${completed} de ${total} concluídas`;
  progressValue.textContent = `${percent}%`;
  progressRing.style.setProperty("--progress", `${percent}%`);
  progressRing.setAttribute("aria-valuenow", percent);
}

function renderTaskList() {
  const visibleTasks = tasks.filter((task) => (
    activeFilter === "all" || task.completed === (activeFilter === "completed")
  ));
  const taskItems = document.createDocumentFragment();

  for (const task of visibleTasks) {
    const item = taskTemplate.content.firstElementChild.cloneNode(true);
    item.dataset.id = task.id;
    item.classList.toggle("is-completed", task.completed);
    item.querySelector(".task-toggle").checked = task.completed;
    item.querySelector(".task-text").textContent = task.title;
    item.querySelector(".delete-button").setAttribute("aria-label", `Excluir tarefa: ${task.title}`);
    taskItems.append(item);
  }

  taskList.replaceChildren(taskItems);
  taskList.hidden = visibleTasks.length === 0;
  emptyState.hidden = !taskList.hidden;
  const [title, description] = emptyMessages[activeFilter];
  emptyTitle.textContent = title;
  emptyDescription.textContent = description;

  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", button.dataset.filter === activeFilter);
  }
}

function commitTasks() {
  saveTasks();
  renderSummary();
  renderTaskList();
}

function updateFromTaskControl(control, updateTask) {
  const row = control.closest(".task-item");
  const task = tasks.find((item) => item.id === row.dataset.id);
  if (!task) return;

  const rowIndex = Array.from(taskList.children).indexOf(row);
  const hadFocus = document.activeElement === control;
  updateTask(task);
  commitTasks();

  if (hadFocus) {
    const nextIndex = Math.min(rowIndex, taskList.children.length - 1);
    const selector = control.matches(".task-toggle") ? ".task-toggle" : ".delete-button";
    const nextControl = taskList.children[nextIndex]?.querySelector(selector);
    const selectedFilter = filters.querySelector('[aria-pressed="true"]');
    (nextControl ?? selectedFilter).focus();
  }
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();

  if (!title) {
    titleInput.setCustomValidity("Digite uma tarefa para continuar.");
    titleInput.reportValidity();
    return;
  }

  const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  tasks.unshift({ id, title, completed: false });
  if (activeFilter === "completed") activeFilter = "all";

  commitTasks();
  taskForm.reset();
  titleInput.focus();
  showFeedback("Tarefa adicionada.");
});

titleInput.addEventListener("input", () => titleInput.setCustomValidity(""));

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  renderTaskList();
});

taskList.addEventListener("change", (event) => {
  const checkbox = event.target;
  if (!checkbox.matches(".task-toggle")) return;

  updateFromTaskControl(checkbox, (task) => {
    task.completed = checkbox.checked;
    showFeedback(task.completed ? "Tarefa concluída." : "Tarefa marcada como pendente.");
  });
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest(".delete-button");
  if (!button) return;

  updateFromTaskControl(button, (task) => {
    tasks = tasks.filter((item) => item.id !== task.id);
    showFeedback("Tarefa excluída.", "removed");
  });
});

renderToday();
renderSummary();
renderTaskList();
