// notes.js - Notes loading and display functions
const supabaseClient = window.supabaseClient;

async function loadNotes() {
    const notesGrid = document.getElementById('notes-grid');
    notesGrid.innerHTML = '<div class="note-card loading"><div class="note-content"><h4>Loading notes...</h4></div></div>';

    try {
        const { data: notes, error } = await supabaseClient
            .from('notes')
            .select(`
                *,
                profiles:user_id (
                    full_name,
                    email
                )
            `)
            .order('uploaded_at', { ascending: false });

        if (error) throw error;

        if (!notes || notes.length === 0) {
            notesGrid.innerHTML = '<div class="note-card empty"><div class="note-content"><h4>No notes uploaded yet</h4><p>Be the first to share some knowledge!</p></div></div>';
            return;
        }

        const cards = notes.map(note => {
            const uploadedAt = new Date(note.uploaded_at).toLocaleDateString();
            const uploaderName = note.profiles?.full_name || note.profiles?.email || 'Anonymous';
            const fileIcon = getFileIcon(note.original_name);

            return `
                <div class="note-card">
                    <div class="note-header">
                        <span class="file-icon">${fileIcon}</span>
                        <span class="file-type">${note.original_name.split('.').pop().toUpperCase()}</span>
                    </div>
                    <div class="note-content">
                        <h4>${escapeHtml(note.title)}</h4>
                        <p class="note-meta">By ${escapeHtml(uploaderName)} • ${uploadedAt}</p>
                        <a href="${note.file_url}" target="_blank" rel="noreferrer" class="btn btn-outline">View / Download</a>
                    </div>
                </div>`;
        });

        notesGrid.innerHTML = cards.join('');
    } catch (error) {
        console.error('Error loading notes:', error);
        notesGrid.innerHTML = '<div class="note-card error"><div class="note-content"><h4>Unable to load notes</h4><p>Check console for errors.</p></div></div>';
        showMessage('Failed to load notes: ' + error.message, 'error');
    }
}

function getFileIcon(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const icons = {
        ppt: '📊',
        pptx: '📊',
        xls: '📈',
        xlsx: '📈',
        pdf: '📄',
        doc: '📝',
        docx: '📝'
    };
    return icons[ext] || '📄';
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}