// main.js - Main application logic
const supabaseClient = window.supabaseClient;

function setUserInterface(user) {
    if (user) {
        const userName = user.user_metadata?.full_name || user.email;
        document.getElementById('user-name').textContent = userName;
        showSection('dashboard-section');
        clearMessage();
        loadNotes();
    } else {
        showSection('login-section');
        document.getElementById('notes-grid').innerHTML = '<div class="note-card"><div class="note-content"><h4>Login to see notes.</h4></div></div>';
    }
}

function setupFormListeners() {
    const signupForm = document.getElementById('signup-form');
    const loginForm = document.getElementById('login-form');
    const uploadForm = document.getElementById('upload-form');
    const logoutButton = document.getElementById('logout-button');
    const showLoginBtn = document.getElementById('show-login');
    const showSignupBtn = document.getElementById('show-signup');
    const showDashboardBtn = document.getElementById('show-dashboard');

    signupForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearMessage();

        const name = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;

        if (!name || !email || !password) {
            showMessage('Please complete all signup fields.', 'error');
            return;
        }

        try {
            const { data } = await registerUser(name, email, password);
            const signedInUser = data?.session?.user;
            if (signedInUser) {
                setUserInterface(signedInUser);
                showMessage('Signup successful. Welcome!', 'success');
            } else {
                showMessage('Signup successful. Please check your email to confirm your account.', 'success');
                showSection('login-section');
            }
        } catch (error) {
            console.error('Signup error:', error);
            showMessage('Signup failed: ' + error.message, 'error');
        }
    });

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearMessage();

        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            showMessage('Enter both email and password.', 'error');
            return;
        }

        try {
            const { data } = await loginUser(email, password);
            const signedInUser = data?.session?.user || data?.user;
            if (!signedInUser) {
                throw new Error('Unable to retrieve user after login.');
            }
            setUserInterface(signedInUser);
            showMessage('Login successful.', 'success');
        } catch (error) {
            console.error('Login error:', error);
            showMessage('Login failed: ' + error.message, 'error');
        }
    });

    uploadForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearMessage();

        const title = document.getElementById('note-title').value.trim();
        const file = document.getElementById('note-file').files[0];

        if (!title) {
            showMessage('Please enter a title or description.', 'error');
            return;
        }

        if (!validateFile(file)) {
            return;
        }

        try {
            await uploadNote(file, title);
            showMessage('Note uploaded successfully.', 'success');
            uploadForm.reset();
            loadNotes();
        } catch (error) {
            console.error('Upload error:', error);
            showMessage('Upload failed: ' + error.message, 'error');
        }
    });

    logoutButton.addEventListener('click', async () => {
        try {
            await logoutUser();
            showMessage('Logged out successfully.', 'success');
        } catch (error) {
            console.error('Logout error:', error);
            showMessage('Logout failed: ' + error.message, 'error');
        }
    });

    showLoginBtn.addEventListener('click', () => {
        showSection('login-section');
    });

    showSignupBtn.addEventListener('click', () => {
        showSection('signup-section');
    });

    showDashboardBtn.addEventListener('click', async () => {
        clearMessage();
        const { data, error } = await supabaseClient.auth.getSession();
        if (error) {
            console.error('Dashboard auth check error:', error);
            showMessage('Unable to verify session.', 'error');
            showSection('login-section');
            return;
        }

        const user = data?.session?.user;
        if (user) {
            setUserInterface(user);
        } else {
            showMessage('Please login first.', 'error');
            showSection('login-section');
        }
    });
}

async function initializeAuthState() {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) {
        console.error('Auth initialization error:', error);
        showSection('login-section');
        return;
    }
    setUserInterface(data?.session?.user);
}

supabaseClient.auth.onAuthStateChange((event, session) => {
    setUserInterface(session?.user);
});

window.addEventListener('DOMContentLoaded', () => {
    setupFormListeners();
    initializeAuthState();
});
