// auth.js - Supabase Authentication functions
const supabaseClient = window.supabaseClient;

async function registerUser(name, email, password) {
    const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: name
            }
        }
    });

    if (error) throw error;

    // If trigger didn't create profile, create it manually
    if (data.user) {
        const { error: profileError } = await supabaseClient
            .from('profiles')
            .upsert([
                {
                    id: data.user.id,
                    full_name: name,
                    email: email
                }
            ]);

        if (profileError) {
            console.warn('Profile creation failed:', profileError);
            // Don't throw error, signup succeeded
        }
    }

    return data;
}

async function loginUser(email, password) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
    });

    if (error) throw error;
    return data;
}

async function logoutUser() {
    const { error } = await supabaseClient.auth.signOut();
    if (error) throw error;
}