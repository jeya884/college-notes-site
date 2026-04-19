// ui.js - UI utility functions

function showMessage(text, type = 'info') {
    const messageBox = document.getElementById('message');
    messageBox.textContent = text;
    messageBox.className = `alert ${type}`;
    messageBox.style.display = 'block';
}

function clearMessage() {
    const messageBox = document.getElementById('message');
    messageBox.style.display = 'none';
    messageBox.textContent = '';
}

function showElement(id, visible) {
    const el = document.getElementById(id);
    if (el) {
        el.style.display = visible ? 'block' : 'none';
    }
}

function showSection(sectionId) {
    const sections = ['login-section', 'signup-section', 'dashboard-section'];
    sections.forEach(id => {
        showElement(id, id === sectionId);
    });
    // Update nav button active state
    document.querySelectorAll('.nav-link').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeBtn = document.getElementById('show-' + sectionId.replace('-section', ''));
    if (activeBtn) activeBtn.classList.add('active');
}