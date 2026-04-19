// upload.js - Supabase File upload functions
const supabaseClient = window.supabaseClient;

const allowedExtensions = ['ppt', 'pptx', 'xls', 'xlsx', 'pdf', 'doc', 'docx'];

function validateFile(file) {
    if (!file) {
        showMessage('Please choose a file to upload.', 'error');
        return false;
    }

    const extension = file.name.split('.').pop().toLowerCase();
    if (!allowedExtensions.includes(extension)) {
        showMessage('Invalid file type. Allowed formats: PPT, PPTX, XLS, XLSX, PDF, DOC, DOCX.', 'error');
        return false;
    }

    if (file.size > 20 * 1024 * 1024) {
        showMessage('File is too large. Maximum 20MB.', 'error');
        return false;
    }

    return true;
}

async function uploadNote(file, title) {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) {
        throw new Error('You must be logged in to upload notes.');
    }

    console.log('Starting upload for user:', user.id);

    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${file.name}`;
    const filePath = `notes/${user.id}/${fileName}`;

    console.log('Uploading to path:', filePath);

    try {
        const { data: uploadData, error: uploadError } = await supabaseClient.storage
            .from('notes')
            .upload(filePath, file);

        if (uploadError) throw uploadError;
        console.log('File uploaded to storage');

        const { data: { publicUrl } } = supabaseClient.storage
            .from('notes')
            .getPublicUrl(filePath);
        console.log('Public URL obtained:', publicUrl);

        const { data: noteData, error: dbError } = await supabaseClient
            .from('notes')
            .insert([
                {
                    title,
                    original_name: file.name,
                    uploaded_by: user.id,
                    file_url: publicUrl,
                    storage_path: filePath
                }
            ]);

        if (dbError) throw dbError;
        console.log('Note added to database');
    } catch (error) {
        console.error('Error during upload process:', error);
        throw error;
    }
}