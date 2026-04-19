# NotesHub - College Notes Marketplace (Supabase Version)

A modern, Supabase-powered platform for college students to share and discover study notes. Built with a sleek e-commerce-inspired design.

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Hosting**: Static site (Netlify, Vercel, etc.)

## Supabase Setup Steps

### 1. Create Supabase Project
1. Go to https://supabase.com/
2. Sign up/Login
3. Click **New Project**
4. Fill in project details:
   - Name: `college-notes-site`
   - Database Password: Choose a strong password
   - Region: Select closest to you
5. Click **Create Project**
6. Wait for project to be ready (5-10 minutes)

### 2. Get Project Credentials
1. In Supabase Dashboard, go to **Settings** → **API**
2. Copy:
   - **Project URL**: `https://your-project-id.supabase.co`
   - **anon/public key**: The public anon key
3. Open `supabase-config.js` and replace:
   ```javascript
   const SUPABASE_URL = 'https://your-project-id.supabase.co';
   const SUPABASE_ANON_KEY = 'your-anon-key';
   ```

### 3. Set Up Database
1. In Supabase Dashboard, go to **SQL Editor**
2. Copy the content from `supabase-schema.sql` (excluding the commented trigger part)
3. Paste into the SQL Editor
4. Click **Run** to execute the SQL
5. **Note**: The trigger for auto-creating profiles is commented out due to permission restrictions. Profiles are created automatically in the frontend code.

### 4. Enable Authentication
1. Go to **Authentication** → **Settings**
2. Under **Site URL**, add your deployment URL (e.g., `https://your-netlify-site.netlify.app`)
3. Under **Redirect URLs**, add the same URL
4. **Email Confirmations**: Enable if you want email verification

### 5. Set Up Storage
1. Go to **Storage** in the sidebar
2. Click **Create Bucket**
3. Name: `notes`
4. Make it **Public** (so files can be downloaded)
5. Click **Create Bucket**

### 6. Configure Storage Policies
1. In Storage, click on the `notes` bucket
2. Go to **Policies** tab
3. Click **Add Policy**
4. Create policy for uploads:
   - **Name**: `Allow authenticated uploads`
   - **Allowed operations**: SELECT, INSERT, UPDATE
   - **Policy definition**:
     ```sql
     bucket_id = 'notes'
     AND auth.role() = 'authenticated'
     AND (storage.foldername(name))[1] = auth.uid()::text
     ```
5. Create another policy for downloads:
   - **Name**: `Allow authenticated downloads`
   - **Allowed operations**: SELECT
   - **Policy definition**:
     ```sql
     bucket_id = 'notes'
     AND auth.role() = 'authenticated'
     ```

### 7. Deploy and Test
1. Deploy your static files to Netlify/Vercel
2. Test signup, login, upload, and browsing
3. Check Supabase Dashboard for data

## File Structure

- `index.html` - Main page with sections for login, signup, dashboard
- `style.css` - Modern CSS with gradients, cards, responsive design
- `supabase-config.js` - Supabase client configuration
- `ui.js` - UI utilities and section management
- `auth.js` - Supabase authentication functions
- `upload.js` - File upload to Supabase Storage
- `notes.js` - Notes loading from Supabase Database
- `script.js` - Main app logic
- `supabase-schema.sql` - Database setup SQL

## Features

- **User Authentication**: Secure signup and login with Supabase Auth
- **File Upload**: Share notes to Supabase Storage
- **Notes Marketplace**: Browse notes in an intuitive card-based layout
- **Responsive Design**: Works perfectly on desktop and mobile
- **Modern UI**: Clean, professional design with smooth animations

## Deployment

Deploy to Netlify or any static hosting service. Set publish directory to `/`.
