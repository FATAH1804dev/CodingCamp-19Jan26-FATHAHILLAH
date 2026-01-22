const taskForm = document.getElementById("task-form");
const taskTitleInput = document.getElementById("task-title");
const taskDateInput = document.getElementById("task-date");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const formError = document.getElementById("form-error");
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
const todayDate = document.getElementById("today-date");

const tasks = [];
let currentFilter = "all";

const createId = () => `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const formatDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric"
    });
};

const setTodayLabel = () => {
    const today = new Date();
    todayDate.textContent = today.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric"
    });
    const iso = today.toISOString().split("T")[0];
    taskDateInput.value = iso;
    taskDateInput.min = iso;
};

const validateForm = () => {
    const title = taskTitleInput.value.trim();
    const date = taskDateInput.value.trim();

    if (!title) {
        formError.textContent = "Please enter a task.";
        return false;
    }

    if (!date) {
        formError.textContent = "Please select a date.";
        return false;
    }

    formError.textContent = "";
    return true;
};

const getFilteredTasks = () => {
    if (currentFilter === "active") {
        return tasks.filter((task) => !task.done);
    }
    if (currentFilter === "done") {
        return tasks.filter((task) => task.done);
    }
    return tasks;
};

const renderTasks = () => {
    const filteredTasks = getFilteredTasks();
    taskList.innerHTML = "";

    if (filteredTasks.length === 0) {
        emptyState.style.display = "block";
        return;
    }

    emptyState.style.display = "none";
    filteredTasks.forEach((task) => {
        const item = document.createElement("li");
        item.className = `task-item${task.done ? " done" : ""}`;
        item.dataset.id = task.id;

        const toggle = document.createElement("button");
        toggle.className = `task-toggle${task.done ? " is-checked" : ""}`;
        toggle.type = "button";
        toggle.setAttribute("aria-label", "Toggle task done");
        toggle.dataset.action = "toggle";

        const details = document.createElement("div");
        details.innerHTML = `
            <span class="task-title">${task.title}</span>
            <span class="task-date">${formatDate(task.date)}</span>
        `;

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.type = "button";
        deleteBtn.textContent = "Delete";
        deleteBtn.dataset.action = "delete";

        actions.appendChild(deleteBtn);

        item.appendChild(toggle);
        item.appendChild(details);
        item.appendChild(actions);

        taskList.appendChild(item);
    });
};

const addTask = () => {
    tasks.unshift({
        id: createId(),
        title: taskTitleInput.value.trim(),
        date: taskDateInput.value.trim(),
        done: false
    });

    taskForm.reset();
    renderTasks();
};

const setFilter = (filter) => {
    currentFilter = filter;
    filterButtons.forEach((button) => {
        button.classList.toggle("is-active", button.dataset.filter === filter);
    });
    renderTasks();
};

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm()) return;
    addTask();
});

taskTitleInput.addEventListener("input", () => {
    if (formError.textContent) {
        validateForm();
    }
});

taskDateInput.addEventListener("input", () => {
    if (formError.textContent) {
        validateForm();
    }
});

taskList.addEventListener("click", (event) => {
    const action = event.target.dataset.action;
    if (!action) return;
    const item = event.target.closest(".task-item");
    if (!item) return;

    const taskId = item.dataset.id;
    const task = tasks.find((entry) => entry.id === taskId);
    if (!task) return;

    if (action === "toggle") {
        task.done = !task.done;
    }

    if (action === "delete") {
        const index = tasks.findIndex((entry) => entry.id === taskId);
        if (index !== -1) {
            tasks.splice(index, 1);
        }
    }

    renderTasks();
});

filterButtons.forEach((button) => {
    button.addEventListener("click", () => setFilter(button.dataset.filter));
});

setTodayLabel();
renderTasks();
