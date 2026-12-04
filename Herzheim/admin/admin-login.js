const loginForm = document.getElementById('login-form');
const errorMessage = document.getElementById('error-message');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    
    const formData = new FormData(loginForm);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            throw new Error('Login failed');
        }

        const result = await response.json();
        if (result.success) {
            window.location.href = '/admin/dashboard.html'; // Redirect to the new admin dashboard
        } else {
            errorMessage.textContent = result.message || 'Invalid credentials';
        }
    } catch (error) {
        errorMessage.textContent = error.message;
    }
});