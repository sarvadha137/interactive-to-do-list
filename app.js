
// Get HTML elements
const form = document.getElementById("form");
const input = document.getElementById("text");
const list = document.getElementById("list");
const count = document.getElementById("count");
const clearButton = document.getElementById("clear-completed");
const filters = document.querySelector(".filters");

// Application state
let tasks = [];
let currentFilter = "all";

// Load tasks from LocalStorage
function load() {
    try {
        const storedTasks = JSON.parse(
            localStorage.getItem("tasks")
        );

        return Array.isArray(storedTasks) ? storedTasks : [];
    } catch (error) {
        return [];
    }
}

// Save tasks to LocalStorage
function save() {
    try {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    } catch (error) {
        console.error("Unable to save tasks:", error);
    }
}

// Render tasks on the page
function render() {
    list.replaceChildren();

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === "active") return !task.done;
        if (currentFilter === "done") return task.done;
        return true;
    });

    if (filteredTasks.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "empty-message";

    const message = document.createElement("span");

    message.textContent = tasks.length === 0
        ? "Nothing on your list yet. Add a task to get started!"
        : currentFilter === "active"
            ? "No active tasks. You're all caught up!"
            : currentFilter === "done"
                ? "No completed tasks yet."
                : "No tasks found.";

    emptyMessage.append(message);
    list.append(emptyMessage);
}

    filteredTasks.forEach(task => {
        const li = document.createElement("li");

        li.dataset.id = task.id;
        li.className = task.done ? "done" : "";

        const label = document.createElement("span");
        label.textContent = task.text;

        const toggleButton = document.createElement("button");
        toggleButton.textContent = task.done ? "Undo" : "Done";
        toggleButton.dataset.action = "toggle";
        toggleButton.type = "button";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.type = "button";

        li.append(label, toggleButton, deleteButton);
        list.append(li);
    });

    // Update remaining task counter
    const remaining = tasks.filter(task => !task.done).length;

    count.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;

    // Update active filter styling
    filters.querySelectorAll("button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );
    });
}

// Add a new task
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = input.value.trim();

    if (!text) {
        input.focus();
        return;
    }

    tasks.push({
        id: Date.now() + Math.random(),
        text: text,
        done: false
    });

    input.value = "";

    save();
    render();
    input.focus();
});

// Complete or delete tasks
list.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button || !list.contains(button)) return;

    const li = button.closest("li");
    const id = Number(li.dataset.id);

    if (button.dataset.action === "delete") {
        tasks = tasks.filter(task => task.id !== id);
    }

    if (button.dataset.action === "toggle") {
        tasks.forEach(task => {
            if (task.id === id) {
                task.done = !task.done;
            }
        });
    }

    save();
    render();
});

// Filter tasks
filters.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-filter]");

    if (!button) return;

    currentFilter = button.dataset.filter;
    render();
});

// Clear completed tasks
clearButton.addEventListener("click", function() {
    tasks = tasks.filter(task => !task.done);

    save();
    render();
});

// Load saved tasks when the app starts
tasks = load();
render();
