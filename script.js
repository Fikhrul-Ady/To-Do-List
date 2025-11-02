// Initialize localStorage if not exists
if (!localStorage.getItem('tasks')) {
    localStorage.setItem('tasks', JSON.stringify([]));
}

// DOM Elements
const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const deleteAllBtn = document.getElementById('delete-all-btn');
const todoList = document.getElementById('todo-list');
const doneList = document.getElementById('done-list');
const currentTimeEl = document.getElementById('current-time');
const priorityButtons = document.querySelectorAll('.priority-btn');

let selectedPriority = 'Medium';

// Set default priority
priorityButtons[1].classList.add('selected');

// Update time display
function updateTime() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentTimeEl.textContent = now.toLocaleDateString('id-ID', options);
}

// Priority selection
priorityButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        priorityButtons.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedPriority = btn.dataset.priority; // ✅ FIX: update variable
    });
});

// Load tasks from localStorage
function loadTasks() {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    renderTasks(tasks);
}

// Render tasks to UI
function renderTasks(tasks) {
    todoList.innerHTML = '';
    doneList.innerHTML = '';

    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.done ? 'task-done' : ''}`;
        li.dataset.id = task.id;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.done;

        const contentDiv = document.createElement('div');
        contentDiv.className = 'task-content';

        const textSpan = document.createElement('span');
        textSpan.className = 'task-text';
        textSpan.textContent = task.task;

        const prioritySpan = document.createElement('span');
        prioritySpan.className = `task-priority priority-${task.priority.toLowerCase()}`;
        prioritySpan.textContent = task.priority;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-delete';
        deleteBtn.innerHTML = '&times;';

        contentDiv.appendChild(textSpan);
        contentDiv.appendChild(prioritySpan);

        li.appendChild(checkbox);
        li.appendChild(contentDiv);
        li.appendChild(deleteBtn);

        if (task.done) {
            doneList.appendChild(li);
        } else {
            todoList.appendChild(li);
        }
    });

    // Empty states
    if (todoList.children.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = 'Belum ada tugas yang harus dikerjakan.';
        todoList.appendChild(empty);
    }

    if (doneList.children.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = 'Belum ada tugas yang selesai.';
        doneList.appendChild(empty);
    }
}

// Add new task
function addTask() {
    const taskText = taskInput.value.trim();
    if (!taskText) return alert('Silakan tulis tugasnya!');

    const newTask = {
        id: Date.now().toString(),
        task: taskText,
        priority: selectedPriority,
        date: new Date().toISOString().split('T')[0],
        done: false,
        createdAt: new Date().toISOString()
    };

    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    tasks.push(newTask);
    localStorage.setItem('tasks', JSON.stringify(tasks));

    taskInput.value = '';
    selectedPriority = 'Medium';
    priorityButtons.forEach(btn => btn.classList.remove('selected'));
    priorityButtons[1].classList.add('selected');

    loadTasks();
}

// Toggle task done status (using event delegation)
todoList.addEventListener('change', function (e) {
    if (e.target.classList.contains('task-checkbox')) {
        const taskId = e.target.closest('li').dataset.id;
        toggleDone(taskId);
    }
});

doneList.addEventListener('change', function (e) {
    if (e.target.classList.contains('task-checkbox')) {
        const taskId = e.target.closest('li').dataset.id;
        toggleDone(taskId);
    }
});

function toggleDone(id) {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex !== -1) {
        tasks[taskIndex].done = !tasks[taskIndex].done;
        localStorage.setItem('tasks', JSON.stringify(tasks));
        loadTasks();
    }
}

// Delete single task (using event delegation)
todoList.addEventListener('click', function (e) {
    if (e.target.classList.contains('task-delete')) {
        const taskId = e.target.closest('li').dataset.id;
        deleteTask(taskId);
    }
});

doneList.addEventListener('click', function (e) {
    if (e.target.classList.contains('task-delete')) {
        const taskId = e.target.closest('li').dataset.id;
        deleteTask(taskId);
    }
});

function deleteTask(id) {
    if (confirm('Yakin ingin menghapus tugas ini?')) {
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        const filteredTasks = tasks.filter(t => t.id !== id);
        localStorage.setItem('tasks', JSON.stringify(filteredTasks));
        loadTasks();
    }
}

// Delete all tasks
function deleteAllTasks() {
    if (confirm('Yakin ingin menghapus SEMUA tugas?')) {
        localStorage.setItem('tasks', JSON.stringify([]));
        loadTasks();
    }
}

// Event Listeners
addTaskBtn.addEventListener('click', addTask);
deleteAllBtn.addEventListener('click', deleteAllTasks);
taskInput.addEventListener('keypress', e => {
    if (e.key === 'Enter') addTask();
});

// Initial load
updateTime();
setInterval(updateTime, 60000);
loadTasks();