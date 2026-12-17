
// GET HTML ELEMENTS

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");

const totalCount = document.getElementById("totalCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");

const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");
const emptyMessage = document.getElementById("emptyMessage");

const themeBtn = document.getElementById("themeBtn");


// APPLICATION STATE

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";


// SAVE TASKS IN LOCAL STORAGE

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// ADD TASK

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskName = taskInput.value.trim();

    if (taskName === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        text: taskName,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    taskInput.value = "";

    renderTasks();

});


// DISPLAY TASKS

function renderTasks() {

    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(function(task) {

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "active" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        const matchesSearch =
            task.text.toLowerCase().includes(searchText);

        return matchesFilter && matchesSearch;

    });


    filteredTasks.forEach(function(task) {

        const taskItem = document.createElement("div");

        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("done");
        }

        taskItem.innerHTML = `
            <input
                type="checkbox"
                class="task-check"
                data-action="toggle"
                data-id="${task.id}"
                ${task.completed ? "checked" : ""}
            >

            <span class="task-text"></span>

            <div class="task-actions">

                <button
                    class="action-btn"
                    data-action="edit"
                    data-id="${task.id}">
                    ✎
                </button>

                <button
                    class="action-btn delete-btn"
                    data-action="delete"
                    data-id="${task.id}">
                    ✕
                </button>

            </div>
        `;

        // Safely insert user-provided text
        taskItem.querySelector(".task-text").textContent = task.text;

        taskList.appendChild(taskItem);

    });


    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    updateStats();

}


// EVENT DELEGATION

taskList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "edit") {

        editTask(id);

    }

    if (action === "delete") {

        deleteTask(id);

    }

});


// CHECKBOX EVENT DELEGATION

taskList.addEventListener("change", function(event) {

    if (!event.target.matches(".task-check")) return;

    const id = event.target.dataset.id;

    const task = tasks.find(function(task) {
        return task.id === id;
    });

    if (task) {
        task.completed = event.target.checked;
        saveTasks();
        renderTasks();
    }

});


// EDIT TASK

function editTask(id) {

    const task = tasks.find(function(task) {
        return task.id === id;
    });

    if (!task) return;

    const updatedText = prompt("Edit your task:", task.text);

    if (updatedText === null) return;

    if (updatedText.trim() === "") {
        alert("Task cannot be empty!");
        return;
    }

    task.text = updatedText.trim();

    saveTasks();

    renderTasks();

}


// DELETE TASK

function deleteTask(id) {

    const confirmDelete = confirm("Do you want to delete this task?");

    if (!confirmDelete) return;

    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();

    renderTasks();

}


// FILTER TASKS

function setFilter(filter) {

    currentFilter = filter;

    document.querySelectorAll("[data-filter]").forEach(function(button) {

        button.classList.toggle(
            "selected",
            button.dataset.filter === filter
        );

        if (button.classList.contains("nav-btn")) {
            button.classList.toggle(
                "active",
                button.dataset.filter === filter
            );
        }

    });

    renderTasks();

}


// FILTER BUTTON EVENTS

document.querySelectorAll("[data-filter]").forEach(function(button) {

    button.addEventListener("click", function() {

        setFilter(button.dataset.filter);

    });

});


// SEARCH TASKS

searchInput.addEventListener("input", function() {

    renderTasks();

});


// UPDATE STATISTICS

function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const active = total - completed;

    totalCount.textContent = total;

    activeCount.textContent = active;

    completedCount.textContent = completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    progressText.textContent = percentage + "%";

    progressFill.style.width = percentage + "%";

}


// DARK MODE

themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeBtn.textContent = isDark ? "☀️" : "🌙";

    localStorage.setItem("darkMode", isDark);

});


// RESTORE THEME

if (localStorage.getItem("darkMode") === "true") {

    document.body.classList.add("dark");

    themeBtn.textContent = "☀️";

}


// INITIALIZE APPLICATION

renderTasks();
