const SUPABASE_URL = "https://wirefeacpzgckowtxjdj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_9KAr-tqOejwCkl9NhBaX4A_kska5gNu";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

document.addEventListener("DOMContentLoaded", () => {
    const passwordInput = document.getElementById("password");
    const togglePassword = document.getElementById("toggle-password");
    const loginForm = document.getElementById("login-form");
    const loginMessage = document.getElementById("login-message");
    const loginButton = loginForm.querySelector('button[type="submit"]');

    const forgotPasswordLink = document.getElementById("forgot-password");

    function showMessage(message, color) {
        loginMessage.textContent = message;
        loginMessage.style.color = color;
    }

    forgotPasswordLink.addEventListener("click", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();

    if (!email) {
        showMessage("Enter your email address first.", "#b91c1c");
        document.getElementById("email").focus();
        return;
    }

    try {
        showMessage("Sending password recovery email...", "#1d4ed8");

        const { error } = await supabaseClient.auth.resetPasswordForEmail(
            email,
            {
                redirectTo: window.location.origin + "/reset-password.html"
            }
        );

        if (error) {
            showMessage(error.message, "#b91c1c");
            return;
        }

        showMessage(
            "If the account exists, a password recovery link will be sent to your email.",
            "#15803d"
        );
    } catch (error) {
        showMessage(
            "Unable to send the recovery email. Check your internet connection and try again.",
            "#b91c1c"
        );
    }
});

    // Show or hide the password
    togglePassword.addEventListener("click", () => {
        const showPassword = passwordInput.type === "password";

        passwordInput.type = showPassword ? "text" : "password";
        togglePassword.textContent = showPassword ? "Hide" : "Show";
        togglePassword.setAttribute(
            "aria-label",
            showPassword ? "Hide password" : "Show password"
        );
    });

    // Sign in using Supabase Auth
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = passwordInput.value;

        loginButton.disabled = true;
        loginButton.textContent = "Signing in...";
        showMessage("", "");

        try {
            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

            if (error) {
                showMessage(
                    "Sign in failed. Check your email and password, then try again.",
                    "#b91c1c"
                );
                return;
            }

           showMessage("Signed in successfully!", "#15803d");

// Retrieve the signed-in user's role
const { data: roleData, error: roleError } = await supabaseClient
    .from("lms_user_roles")
    .select("role")
    .eq("user_id", data.user.id)
    .maybeSingle();

if (roleError) {
    showMessage(
        "Signed in, but unable to determine your user role: " + roleError.message,
        "#b91c1c"
    );
    return;
}

// Check whether Administrator Login was requested
const adminLoginRequested =
    new URLSearchParams(window.location.search).get("mode") === "admin";

// Restrict Administrator Login to administrators
if (adminLoginRequested && roleData?.role !== "admin") {

    await supabaseClient.auth.signOut();

    showMessage(
        "Access denied. Only administrators can use Administrator Login.",
        "#b91c1c"
    );

    return;
}

// Redirect according to the assigned role
if (roleData?.role === "admin") {
    window.location.href = "admin-dashboard.html";
} else {
    window.location.href = "index.html";
}
        } catch (error) {
            showMessage(
                "Unable to sign in. Check your internet connection and try again.",
                "#b91c1c"
            );
        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "Sign in";
        }
    });
});