const API_URL = 'http://127.0.0.1:8000';
let currentToken = localStorage.getItem('token');

// Redirect to login if not authenticated
if (!currentToken) {
    window.location.href = 'index.html';
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function logout() {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}

async function fetchUser() {
    try {
        const res = await fetch(`${API_URL}/user/is_auth`, {
            headers: { 'authorization': `Bearer ${currentToken}` }
        });
        if (res.ok) {
            const user = await res.json();
            document.getElementById('user-greeting').textContent = `Hello, ${user.name}!`;
            
            // Pre-fill settings form
            document.getElementById('set-name').value = user.name;
            document.getElementById('set-email').value = user.email;
        } else {
            logout();
        }
    } catch (err) {
        console.error(err);
    }
}

async function fetchTasks() {
    try {
        const res = await fetch(`${API_URL}/tasks/all_tasks`, {
            headers: { 'authorization': `Bearer ${currentToken}` }
        });
        const tasks = await res.json();
        
        window.allTasks = tasks; // Save for analytics

        const list = document.getElementById('task-list');
        list.innerHTML = '';
        
        // Update Stats
        document.getElementById('stat-total').textContent = tasks.length;
        const completedCount = tasks.filter(t => t.is_completed).length;
        document.getElementById('stat-completed').textContent = completedCount;

        if (tasks.length === 0) {
            list.innerHTML = `<div style="text-align: center; color: var(--text-secondary); padding: 2rem;">No tasks found. Create one!</div>`;
            return;
        }

        tasks.forEach(task => {
            const item = document.createElement('div');
            item.className = `task-item ${task.is_completed ? 'completed' : ''}`;
            
            const badge = task.is_completed 
                ? `<span class="badge badge-completed">Completed</span>`
                : `<span class="badge badge-pending">Pending</span>`;

            const completeAction = task.is_completed 
                ? ``
                : `<button class="action-btn complete" onclick="completeTask(${task.id})" title="Mark Complete"><i class="fas fa-check"></i></button>`;

            item.innerHTML = `
                <div class="task-info">
                    <div class="task-header-row">
                        <div class="task-title">${task.title}</div>
                        ${badge}
                    </div>
                    <div class="task-desc">${task.description}</div>
                </div>
                <div class="task-actions">
                    ${completeAction}
                    <button class="action-btn edit" onclick="openEditModal(${task.id}, '${task.title.replace(/'/g, "\\'")}', '${task.description.replace(/'/g, "\\'")}')" title="Edit Task"><i class="fas fa-pen"></i></button>
                    <button class="action-btn delete" onclick="deleteTask(${task.id})" title="Delete Task"><i class="fas fa-trash"></i></button>
                </div>
            `;
            list.appendChild(item);
        });
    } catch (err) {
        showToast('Error loading tasks', 'error');
    }
}

async function createTask(e) {
    e.preventDefault();
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-desc').value;
    const btn = document.getElementById('add-task-btn');

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';

    try {
        const res = await fetch(`${API_URL}/tasks/create`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ title, description, is_completed: false })
        });

        if (res.ok) {
            showToast('Task added successfully!');
            document.getElementById('add-task-form').reset();
            fetchTasks();
        } else {
            showToast('Failed to add task', 'error');
        }
    } catch (err) {
        showToast('Network error', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-plus"></i> Add Task';
    }
}

async function completeTask(id) {
    try {
        // Need to fetch current task data first to send in PUT
        const taskRes = await fetch(`${API_URL}/tasks/one_task/${id}`, {
            headers: { 'authorization': `Bearer ${currentToken}` }
        });
        const task = await taskRes.json();

        task.is_completed = true;

        const res = await fetch(`${API_URL}/tasks/update_task/${id}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({
                title: task.title,
                description: task.description,
                is_completed: true
            })
        });

        if (res.ok) {
            showToast('Task completed!');
            fetchTasks();
        } else {
            showToast('Failed to update task', 'error');
        }
    } catch (err) {
        showToast('Network error', 'error');
    }
}

async function deleteTask(id) {
    if(!confirm('Are you sure you want to delete this task?')) return;
    
    try {
        const res = await fetch(`${API_URL}/tasks/delete_task/${id}`, {
            method: 'DELETE',
            headers: { 'authorization': `Bearer ${currentToken}` }
        });

        if (res.ok || res.status === 204) {
            showToast('Task deleted!');
            fetchTasks();
        } else {
            showToast('Failed to delete task', 'error');
        }
    } catch (err) {
        showToast('Network error', 'error');
    }
}

// --- Edit Task Logic ---
function openEditModal(id, title, description) {
    document.getElementById('edit-task-id').value = id;
    document.getElementById('edit-task-title').value = title;
    document.getElementById('edit-task-desc').value = description;
    document.getElementById('edit-modal').style.display = 'flex';
}

function closeEditModal() {
    document.getElementById('edit-modal').style.display = 'none';
}

async function submitEdit(e) {
    e.preventDefault();
    const id = document.getElementById('edit-task-id').value;
    const title = document.getElementById('edit-task-title').value;
    const description = document.getElementById('edit-task-desc').value;

    try {
        // Fetch current status to maintain it
        const taskRes = await fetch(`${API_URL}/tasks/one_task/${id}`, {
            headers: { 'authorization': `Bearer ${currentToken}` }
        });
        const task = await taskRes.json();

        const res = await fetch(`${API_URL}/tasks/update_task/${id}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({
                title: title,
                description: description,
                is_completed: task.is_completed
            })
        });

        if (res.ok) {
            showToast('Task updated successfully!');
            closeEditModal();
            fetchTasks();
        } else {
            showToast('Failed to update task', 'error');
        }
    } catch (err) {
        showToast('Network error', 'error');
    }
}

// --- Tab & Settings Logic ---

function switchTab(tab) {
    document.getElementById('nav-dashboard').classList.remove('active');
    document.getElementById('nav-settings').classList.remove('active');
    
    document.querySelector('.dashboard-grid').parentNode.style.display = 'none';
    document.getElementById('settings-view').style.display = 'none';

    if (tab === 'settings') {
        document.getElementById('nav-settings').classList.add('active');
        document.getElementById('settings-view').style.display = 'block';
        document.getElementById('topbar-title').textContent = 'Settings';
    } else {
        document.getElementById('nav-dashboard').classList.add('active');
        document.querySelector('.dashboard-grid').parentNode.style.display = 'block';
        document.getElementById('topbar-title').textContent = 'Overview';
    }
}

function handleSettings(e) {
    e.preventDefault();
    const btn = document.getElementById('set-btn');
    btn.textContent = 'Saving...';
    btn.disabled = true;

    const name = document.getElementById('set-name').value;
    const email = document.getElementById('set-email').value;
    const password = document.getElementById('set-password').value;

    const payload = {};
    if (name) payload.name = name;
    if (email) payload.email = email;
    if (password) payload.password = password;

    fetch(`${API_URL}/user/update`, {
        method: 'PUT',
        headers: { 
            'Content-Type': 'application/json',
            'authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify(payload)
    })
    .then(async (res) => {
        if (res.ok) {
            showToast('Settings saved successfully!');
            document.getElementById('set-password').value = '';
            fetchUser(); // Refresh header name
        } else {
            const err = await res.json();
            showToast(err.detail || 'Failed to update settings', 'error');
        }
    })
    .catch(() => {
        showToast('Network error', 'error');
    })
    .finally(() => {
        btn.textContent = 'Save Changes';
        btn.disabled = false;
    });
}

// Initialize
window.onload = () => {
    fetchUser();
    fetchTasks();
};
