"use strict";

const STORAGE_KEY = "todo_tasks";

class Todo {
    constructor(listElement) {
        this.listElement = listElement;
        this.tasks = [];
        this.term = "";

        this.loadFromStorage();
    }

    loadFromStorage() {
        const data = localStorage.getItem(STORAGE_KEY);

        if (data) {
            try {
                const parsed = JSON.parse(data);
                if (Array.isArray(parsed)) {
                    this.tasks = parsed;
                    return;
                }
            } catch (e) {
                console.log("Blad JSON.");
            }
        }

        this.tasks = [
            { text: "Zadanie 1", deadline: "2025-07-11 12:00" },
        ];
        this.saveToStorage();
    }

    saveToStorage() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.tasks));
    }

    escapeRegExp(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    highlightText(text, term) {
        const t = term.trim();
        if (t.length < 2) {
            return text; // nic nie rob
        }

        const safeTerm = this.escapeRegExp(t);
        const re = new RegExp("(" + safeTerm + ")", "ig");

        return text.replace(re, "<mark>$1</mark>");
    }

    getFilteredTasks() {
        const t = this.term.toLowerCase();

        if (t.length < 2) {
            return this.tasks;
        }

        return this.tasks.filter(task =>
            task.text.toLowerCase().includes(t)
        );
    }
    draw() {
        this.listElement.innerHTML = "";

        const shownTasks = this.getFilteredTasks();

        for (let i = 0; i < shownTasks.length; i++) {
            const task = shownTasks[i];
            const indexInAll = this.tasks.indexOf(task);

            const li = document.createElement("li");

            const displayText = this.highlightText(task.text, this.term);

            li.innerHTML = `
                <span class="task-text">${displayText}</span>
                <span class="task-deadline">Deadline: ${task.deadline}</span>
                <button class="delete-btn">Usun</button>
            `;

            const deleteBtn = li.querySelector(".delete-btn");
            deleteBtn.addEventListener("click", () => {
                this.removeTask(indexInAll);
            });

            const textSpan = li.querySelector(".task-text");
            const deadlineSpan = li.querySelector(".task-deadline");

            textSpan.addEventListener("click", () => {
                this.editTask(indexInAll);
            });

            deadlineSpan.addEventListener("click", () => {
                this.editTask(indexInAll);
            });

            this.listElement.appendChild(li);
        }
    }

    addTask(text) {
        const trimmed = text.trim();
        if (trimmed === "") return;

        this.tasks.push({
            text: trimmed,
            deadline: "brak"
        });

        this.saveToStorage();
        this.draw();
    }

    removeTask(index) {
        this.tasks.splice(index, 1);
        this.saveToStorage();
        this.draw();
    }

    editTask(index) {
        const task = this.tasks[index];

        const newText = prompt("Nowa nazwa zadania:", task.text);
        if (newText === null || newText.trim() === "") return;

        const newDeadline = prompt(
            "Nowy termin (np. 2025-12-31 14:00):",
            task.deadline
        );
        if (newDeadline === null || newDeadline.trim() === "") return;

        task.text = newText.trim();
        task.deadline = newDeadline.trim();

        this.saveToStorage();
        this.draw();
    }
}

// start
document.addEventListener("DOMContentLoaded", function () {
    const listEl = document.getElementById("task-list");
    const addBtn = document.getElementById("add-task-btn");
    const newTaskInput = document.getElementById("new-task-text");
    const searchInput = document.getElementById("search");

    const todo = new Todo(listEl);
    todo.draw();

    addBtn.addEventListener("click", function () {
        todo.addTask(newTaskInput.value);
        newTaskInput.value = "";
        newTaskInput.focus();
    });

       searchInput.addEventListener("input", function () {
        todo.term = this.value;
        todo.draw();
    });

    window.todo = todo;
});
