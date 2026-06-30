const API_URL = 'http://127.0.0.1:8000';

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function toggleForm(type) {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const forgotForm = document.getElementById('forgot-form');
    const container = document.getElementById('auth-container');
    
    // Add a slight animation effect
    container.style.opacity = '0';
    
    setTimeout(() => {
        loginForm.style.display = 'none';
        registerForm.style.display = 'none';
        forgotForm.style.display = 'none';

        if (type === 'register') {
            registerForm.style.display = 'block';
        } else if (type === 'forgot') {
            forgotForm.style.display = 'block';
        } else {
            loginForm.style.display = 'block';
        }
        
        container.style.opacity = '1';
    }, 200);
}

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const btn = document.getElementById('login-btn');

    btn.textContent = 'Signing In...';
    btn.disabled = true;

    try {
        const res = await fetch(`${API_URL}/user/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (res.ok) {
            localStorage.setItem('token', data.token);
            showToast('Login successful! Redirecting...');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            showToast(data.detail || 'Login failed', 'error');
        }
    } catch (err) {
        showToast('Network error, please try again', 'error');
    } finally {
        btn.textContent = 'Sign In';
        btn.disabled = false;
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const username = document.getElementById('reg-username').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const btn = document.getElementById('reg-btn');

    btn.textContent = 'Creating Account...';
    btn.disabled = true;

    try {
        const res = await fetch(`${API_URL}/user/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, username, email, password })
        });

        const data = await res.json();

        if (res.ok) {
            showToast('Registration successful! Please login.');
            toggleForm('login');
        } else {
            showToast(data.detail || 'Registration failed', 'error');
        }
    } catch (err) {
        showToast('Network error, please try again', 'error');
    } finally {
        btn.textContent = 'Sign Up';
        btn.disabled = false;
    }
}

function handleForgot(e) {
    e.preventDefault();
    const btn = document.getElementById('forgot-btn');
    btn.textContent = 'Sending...';
    btn.disabled = true;

    // Mock API call delay
    setTimeout(() => {
        showToast('Reset link sent! (Mock Success)');
        btn.textContent = 'Send Reset Link';
        btn.disabled = false;
        document.getElementById('forgot-email').value = '';
        setTimeout(() => toggleForm('login'), 2000);
    }, 1500);
}

// Check if already logged in
window.onload = () => {
    const token = localStorage.getItem('token');
    if (token) {
        window.location.href = 'dashboard.html';
    }
};
