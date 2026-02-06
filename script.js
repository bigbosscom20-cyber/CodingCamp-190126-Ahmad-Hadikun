// ==== ELEMENTS ====
const todoForm = document.getElementById('todoForm');
const taskInput = document.getElementById('taskInput');
const dateInput = document.getElementById('dateInput');
const todoList = document.getElementById('todoList');
const noTasks = document.getElementById('noTasks');
const table = document.querySelector('table');
const filterSelect = document.getElementById('filterSelect');
const deleteAllBtn = document.getElementById('deleteAllBtn');

// ==== COUNTERS ====
const totalCount = document.getElementById('totalCount');
const pendingCount = document.getElementById('pendingCount');
const completedCount = document.getElementById('completedCount');

// ==== DATA ====
let todos = [];

// ==== INIT APP ====
function init() {
    console.log('App initialized');
    
    // Set today as default date
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    dateInput.min = today;
    
    // Load saved todos
    loadTodos();
    
    // Setup event listeners
    setupEvents();
    
    // Render initial view
    render();
}

// ==== LOAD TODOS ====
function loadTodos() {
    const saved = localStorage.getItem('todos');
    if (saved) {
        todos = JSON.parse(saved);
        console.log('Loaded todos:', todos);
    }
}

// ==== SAVE TODOS ====
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
    console.log('Saved todos:', todos);
}

// ==== SETUP EVENTS ====
function setupEvents() {
    // Form submit
    todoForm.addEventListener('submit', function(e) {
        e.preventDefault();
        addTask();
    });
    
    // Filter change
    filterSelect.addEventListener('change', function() {
        render();
    });
    
    // Delete all
    deleteAllBtn.addEventListener('click', function() {
        if (todos.length === 0) {
            alert('No tasks to delete!');
            return;
        }
        
        if (confirm(`Delete ALL ${todos.length} tasks?`)) {
            todos = [];
            saveTodos();
            render();
            alert('All tasks deleted!');
        }
    });
}

// ==== ADD TASK ====
function addTask() {
    const task = taskInput.value.trim();
    const date = dateInput.value;
    
    if (!task || !date) {
        alert('Please fill in both fields!');
        return;
    }
    
    // Create new task
    const newTask = {
        id: Date.now(),
        task: task,
        date: date,
        completed: false,
        created: new Date().toISOString()
    };
    
    // Add to array
    todos.push(newTask);
    console.log('Added task:', newTask);
    
    // Save to localStorage
    saveTodos();
    
    // Clear form
    taskInput.value = '';
    taskInput.focus();
    
    // Update UI
    render();
    
    // Show message
    alert('✅ Task added successfully!');
}

// ==== RENDER ====
function render() {
    // Clear table
    todoList.innerHTML = '';
    
    // Get filter
    const filter = filterSelect.value;
    
    // Filter tasks
    let tasksToShow = todos;
    if (filter === 'pending') {
        tasksToShow = todos.filter(t => !t.completed);
    } else if (filter === 'completed') {
        tasksToShow = todos.filter(t => t.completed);
    }
    
    // Show/hide table
    if (tasksToShow.length === 0) {
        noTasks.style.display = 'block';
        table.style.display = 'none';
    } else {
        noTasks.style.display = 'none';
        table.style.display = 'table';
        
        // Add each task to table
        tasksToShow.forEach(task => {
            addTaskToTable(task);
        });
    }
    
    // Update counters
    updateCounters();
}

// ==== ADD TASK TO TABLE ====
function addTaskToTable(task) {
    const row = document.createElement('tr');
    
    // Format date
    const date = new Date(task.date);
    const formattedDate = date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
    
    // Create row
    row.innerHTML = `
        <td>${escapeHtml(task.task)}</td>
        <td>${formattedDate}</td>
        <td>
            <span class="status ${task.completed ? 'completed' : 'pending'}">
                ${task.completed ? 'Completed' : 'Pending'}
            </span>
        </td>
        <td>
            <div class="actions">
                <button class="action-btn complete-btn" onclick="toggleComplete(${task.id})">
                    ${task.completed ? 'Undo' : 'Complete'}
                </button>
                <button class="action-btn delete-btn-sm" onclick="deleteTask(${task.id})">
                    Delete
                </button>
            </div>
        </td>
    `;
    
    todoList.appendChild(row);
}

// ==== TOGGLE COMPLETE ====
function toggleComplete(id) {
    const task = todos.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTodos();
        render();
        alert(`Task marked as ${task.completed ? 'completed' : 'pending'}!`);
    }
}

// ==== DELETE TASK ====
function deleteTask(id) {
    if (confirm('Delete this task?')) {
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        render();
        alert('Task deleted!');
    }
}

// ==== UPDATE COUNTERS ====
function updateCounters() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;
    
    totalCount.textContent = total;
    pendingCount.textContent = pending;
    completedCount.textContent = completed;
}

// ==== ESCAPE HTML ====
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==== START APP ====
document.addEventListener('DOMContentLoaded', init);

// ==== DEBUG FUNCTIONS ====
// Add test data (run in browser console: addTestData())
window.addTestData = function() {
    const testTasks = [
        { task: 'Complete JavaScript project', date: '2024-01-20', completed: false },
        { task: 'Buy groceries', date: '2024-01-19', completed: true },
        { task: 'Call dentist', date: '2024-01-22', completed: false }
    ];
    
    testTasks.forEach(t => {
        todos.push({
            id: Date.now() + Math.random(),
            task: t.task,
            date: t.date,
            completed: t.completed,
            created: new Date().toISOString()
        });
    });
    
    saveTodos();
    render();
    alert('Test data added!');
};

// Clear all data (run in browser console: clearAll())
window.clearAll = function() {
    if (confirm('Clear all data?')) {
        todos = [];
        saveTodos();
        render();
        alert('All data cleared!');
    }
};