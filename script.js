/**
 * Web Technology Mini Project: To-Do List Application
 * Course: 3rd Year CSE
 * 
 * script.js: Contains the complete application logic, state management,
 * DOM interactions, LocalStorage operations, and animation helpers.
 */

// ==========================================================================
// 1. STATE MANAGEMENT
// ==========================================================================

// Global state array containing todo item objects: { id, text, completed }
let todos = [];

// Filter state tracking. Options: 'all' | 'active' | 'completed'
let currentFilter = 'all';

// ==========================================================================
// 2. DOM ELEMENT SELECTORS
// ==========================================================================
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const inputError = document.getElementById('input-error');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');

// Statistics displays
const totalCountEl = document.getElementById('total-count');
const completedCountEl = document.getElementById('completed-count');
const progressPercentEl = document.getElementById('progress-percent');
const progressBarFill = document.getElementById('progress-bar-fill');

// Filter buttons
const filterAllBtn = document.getElementById('filter-all');
const filterActiveBtn = document.getElementById('filter-active');
const filterCompletedBtn = document.getElementById('filter-completed');

// Action buttons
const clearCompletedBtn = document.getElementById('clear-completed');
const themeToggleBtn = document.getElementById('theme-toggle');

// ==========================================================================
// 3. INITIALIZATION & STORAGE FUNCTIONS
// ==========================================================================

/**
 * Initializes the application on page load.
 * Loads saved state from LocalStorage and binds all event listeners.
 */
document.addEventListener('DOMContentLoaded', () => {
    // A. Initialize Theme Settings
    initTheme();

    // B. Load stored todos from LocalStorage
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        try {
            todos = JSON.parse(savedTodos);
        } catch (e) {
            console.error("Failed to parse todos from LocalStorage", e);
            todos = [];
        }
    }

    // C. Bind All Event Listeners
    setupEventListeners();

    // D. Initial Render of the list and stats
    render();
});

/**
 * Saves current todos array to LocalStorage in JSON format.
 */
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// ==========================================================================
// 4. THEME CONTROL FUNCTIONS
// ==========================================================================

/**
 * Configures the light/dark theme preference.
 * Prioritizes: 1. Previously stored choice. 2. System OS preference.
 */
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
        // Fallback to system OS preferences (Dark Mode preferred)
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const defaultTheme = systemPrefersDark ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', defaultTheme);
        localStorage.setItem('theme', defaultTheme);
    }
}

/**
 * Toggles the application between light and dark modes.
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

// ==========================================================================
// 5. EVENT BINDING
// ==========================================================================
function setupEventListeners() {
    // Add task form submission handler
    todoForm.addEventListener('submit', handleAddTodo);

    // Filter button click handlers
    filterAllBtn.addEventListener('click', () => handleFilterChange('all'));
    filterActiveBtn.addEventListener('click', () => handleFilterChange('active'));
    filterCompletedBtn.addEventListener('click', () => handleFilterChange('completed'));

    // Clear completed tasks button
    clearCompletedBtn.addEventListener('click', handleClearCompleted);

    // Theme toggler click handler
    themeToggleBtn.addEventListener('click', toggleTheme);

    // Clean up error state automatically when user begins typing
    todoInput.addEventListener('input', () => {
        if (todoForm.classList.contains('has-error')) {
            todoForm.classList.remove('has-error');
        }
    });

    /**
     * ADVANCED PRACTICE: EVENT DELEGATION
     * Instead of attaching event listeners to each task's delete button & checkbox,
     * we bind a single event listener to the parent list container `<ul>`.
     * This is much more memory efficient and handles dynamically added children automatically.
     */
    todoList.addEventListener('click', (event) => {
        // Find the closest list item element representing the task
        const todoItemEl = event.target.closest('.todo-item');
        if (!todoItemEl) return;
        
        const todoId = parseInt(todoItemEl.dataset.id, 10);

        // A. Handle Checkbox / Complete Toggle click
        if (event.target.closest('.checkbox-container')) {
            // Note: Checkbox input elements change state before click handler executes,
            // we capture the current DOM checked state to update our JavaScript state.
            const checkboxInput = todoItemEl.querySelector('.todo-checkbox');
            toggleTodoStatus(todoId, checkboxInput.checked);
        }
        
        // B. Handle Delete Button click
        if (event.target.closest('.btn-delete')) {
            deleteTodoWithAnimation(todoId, todoItemEl);
        }
    });
}

// ==========================================================================
// 6. EVENT HANDLERS & CORE LOGIC
// ==========================================================================

/**
 * Event handler triggered when adding a new todo item.
 */
function handleAddTodo(event) {
    // Prevent default browser form submission refresh
    event.preventDefault();

    const taskText = todoInput.value.trim();

    // Empty Task Input Validation
    if (taskText === '') {
        // Trigger visual error states
        todoForm.classList.add('has-error');
        todoForm.classList.add('shake-animation');
        
        // Remove shake animation class after completion so it can be re-triggered
        setTimeout(() => {
            todoForm.classList.remove('shake-animation');
        }, 400);
        
        return;
    }

    // Create new todo item object
    const newTodo = {
        id: Date.now(), // Generate a unique timestamp-based ID
        text: taskText,
        completed: false
    };

    // Add to the front of our todo array
    todos.unshift(newTodo);

    // Save and render
    saveTodos();
    render();

    // Reset input field and clear focus
    todoInput.value = '';
    todoInput.focus();
}

/**
 * Toggles a todo item between complete and incomplete.
 */
function toggleTodoStatus(id, isCompleted) {
    const todoIndex = todos.findIndex(item => item.id === id);
    if (todoIndex !== -1) {
        todos[todoIndex].completed = isCompleted;
        saveTodos();
        render();
    }
}

/**
 * Triggers a slide-out animation on the item card before removing it from data.
 * This guarantees a premium visual flow.
 */
function deleteTodoWithAnimation(id, todoItemEl) {
    // Add the removal class to trigger CSS slideOut keyframes
    todoItemEl.classList.add('removing');

    // Wait for the CSS animation to complete before modifying state & re-rendering
    todoItemEl.addEventListener('animationend', () => {
        // Filter out this task from our global list
        todos = todos.filter(item => item.id !== id);
        
        saveTodos();
        render();
    }, { once: true }); // Use `{ once: true }` to automatically unbind listener after execution
}

/**
 * Filters out and clears all completed tasks.
 */
function handleClearCompleted() {
    // Only keep items that are NOT completed
    todos = todos.filter(item => !item.completed);
    
    saveTodos();
    render();
}

/**
 * Handles filter button toggling.
 */
function handleFilterChange(filter) {
    currentFilter = filter;
    
    // Update active visual classes on all filter buttons
    const filterButtons = [filterAllBtn, filterActiveBtn, filterCompletedBtn];
    filterButtons.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    render();
}

// ==========================================================================
// 7. RENDERING SYSTEM
// ==========================================================================

/**
 * Core UI rendering loop. Synchronizes current JavaScript data state
 * with the document DOM.
 */
function render() {
    // A. Apply Filtering Logic
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(item => !item.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(item => item.completed);
    }

    // B. Render Task List Elements
    todoList.innerHTML = ''; // Reset container

    if (filteredTodos.length === 0) {
        // No items in current list: Show empty state
        emptyState.classList.remove('hidden');
        todoList.classList.add('hidden');
        
        // Dynamically adjust empty state subtitle details based on filters
        const emptySubtitleEl = emptyState.querySelector('.empty-subtitle');
        if (currentFilter === 'active') {
            emptySubtitleEl.textContent = "You don't have any active tasks. Add one above!";
        } else if (currentFilter === 'completed') {
            emptySubtitleEl.textContent = "You haven't completed any tasks yet. Finish a task to see it here!";
        } else {
            emptySubtitleEl.textContent = "You have no tasks left. Enjoy your day or add a new one to stay productive!";
        }
    } else {
        // Items exist: Hide empty state and compile tasks
        emptyState.classList.add('hidden');
        todoList.classList.remove('hidden');

        filteredTodos.forEach(todo => {
            const todoItemEl = createTodoItemDOM(todo);
            todoList.appendChild(todoItemEl);
        });
    }

    // C. Update Dynamic Statistics Dashboard
    updateStatistics();
}

/**
 * Factory function to create a new DOM `<li>` node representing a todo item.
 */
function createTodoItemDOM(todo) {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id;

    // Build internal HTML structure (Custom Checkbox + Text + Delete Action Button)
    li.innerHTML = `
        <label class="checkbox-container">
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <span class="checkmark">
                <!-- Checkmark SVG Icon -->
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            </span>
        </label>
        <span class="todo-text">${escapeHTML(todo.text)}</span>
        <button class="btn-delete" aria-label="Delete task">
            <!-- Trash SVG Icon -->
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
        </button>
    `;

    return li;
}

/**
 * Updates the summary numbers and fills the percentage progress bar.
 */
function updateStatistics() {
    const totalCount = todos.length;
    const completedCount = todos.filter(item => item.completed).length;
    
    // Calculate percentage (guard division-by-zero)
    const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

    // Update numbers
    totalCountEl.textContent = totalCount;
    completedCountEl.textContent = completedCount;
    progressPercentEl.textContent = `${percent}%`;

    // Animate progress bar fill width
    progressBarFill.style.width = `${percent}%`;

    // Manage "Clear Completed" visibility (only show when there is a completed task to clear)
    if (completedCount > 0) {
        clearCompletedBtn.style.visibility = 'visible';
        clearCompletedBtn.style.opacity = '1';
    } else {
        // Keep in DOM flow but hide visually to prevent layout shifting
        clearCompletedBtn.style.visibility = 'hidden';
        clearCompletedBtn.style.opacity = '0';
    }
}

// ==========================================================================
// 8. SECURITY & ESCAPING UTILITY
// ==========================================================================

/**
 * Escapes characters to prevent Cross-Site Scripting (XSS) injection attacks.
 * Very important when injecting user text directly into DOM innerHTML.
 */
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
