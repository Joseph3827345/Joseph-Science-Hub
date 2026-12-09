const SUPABASE_URL = "https://wirefeacpzgckowtxjdj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_9KAr-tqOejwCkl9NhBaX4A_kska5gNu";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

document.addEventListener("DOMContentLoaded", () => {
    const signupForm = document.getElementById("signup-form");
    const signupMessage = document.getElementById("signup-message");
    const signupButton = signupForm.querySelector('button[type="submit"]');

    const fullNameInput = document.getElementById("full-name");
    const emailInput = document.getElementById("signup-email");
    const passwordInput = document.getElementById("signup-password");
    const confirmPasswordInput = document.getElementById("confirm-password");

    function showMessage(message, color) {
        signupMessage.textContent = message;
        signupMessage.style.color = color;
    }

    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const fullName = fullNameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        if (password !== confirmPassword) {
            showMessage("Your passwords do not match.", "#b91c1c");
            return;
        }

        signupButton.disabled = true;
        signupButton.textContent = "Creating account...";
        showMessage("", "");

        try {
            const { data, error } = await supabaseClient.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: `${window.location.origin}/index.html`,
                    data: {
                        full_name: fullName
                    }
                }
            });

            if (error) {
                showMessage(error.message, "#b91c1c");
                return;
            }

            if (data.session) {
                showMessage(
                    "Your account has been created successfully! Redirecting...",
                    "#15803d"
                );

                window.location.href = "index.html";
            } else {
                showMessage(
                    "Registration received! Check your email for a confirmation link before signing in.",
                    "#15803d"
                );
                signupForm.reset();
            }

        } catch (error) {
            showMessage(
                "Unable to connect. Check your internet connection and try again.",
                "#b91c1c"
            );
        } finally {
            signupButton.disabled = false;
            signupButton.textContent = "Create My Account";
        }
    });
});