# Interactive To-Do List with LocalStorage (Project 02)

A responsive, accessible To-Do List web application built with **HTML5**, **CSS3**, and **vanilla JavaScript**, following the **InternCircle Task Guide — Fullstack Web Development | Project 02**.

## Folder Structure

```text
todo-app/
├── index.html
├── style.css
├── app.js
└── README.md
```

## Features

- Add tasks via the **Add Task** button or by pressing **Enter**
- Rejects empty or whitespace-only inputs with accessible feedback
- Toggle task completion (with line-through styling) and delete tasks via **event delegation**
- Live remaining-tasks counter (`tasks left`)
- Filter tasks by **All**, **Active**, and **Done**
- **Clear completed** button to remove all finished tasks at once
- Automatic persistence in `localStorage` under the `"tasks"` key, protected with `try/catch` around `JSON.parse`
- Uses `textContent` (never `innerHTML`) for user input to prevent XSS injection

## How to Run Locally with VS Code & Live Server

1. Open the `todo-app` folder in **Visual Studio Code**.
2. Install the **Live Server** extension if not already installed.
3. Open `index.html` and click **Go Live** (or right-click `index.html` → **Open with Live Server**).
