const SUPABASE_URL = "https://wirefeacpzgckowtxjdj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_9KAr-tqOejwCkl9NhBaX4A_kska5gNu";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

document.addEventListener("DOMContentLoaded", () => {
    const resetForm = document.getElementById("reset-password-form");
    const resetMessage = document.getElementById("reset-message");
    const newPasswordInput = document.getElementById("new-password");
    const confirmPasswordInput = document.getElementById("confirm-password");
    const resetButton = resetForm.querySelector('button[type="submit"]');

    function showMessage(message, color) {
        resetMessage.textContent = message;
        resetMessage.style.color = color;
    }

    resetForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const newPassword = newPasswordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        if (newPassword.length < 8) {
            showMessage("Your password must contain at least 8 characters.", "#b91c1c");
            return;
        }

        if (newPassword !== confirmPassword) {
            showMessage("Your passwords do not match.", "#b91c1c");
            return;
        }

        resetButton.disabled = true;
        resetButton.textContent = "Updating password...";
        showMessage("", "");

        try {
            const { data: { session }, error: sessionError } =
                await supabaseClient.auth.getSession();

            if (sessionError || !session) {
                showMessage(
                    "Your recovery link may have expired. Request a new password recovery email.",
                    "#b91c1c"
                );
                return;
            }

            const { error } = await supabaseClient.auth.updateUser({
                password: newPassword
            });

            if (error) {
                showMessage(error.message, "#b91c1c");
                return;
            }

            showMessage(
                "Your password has been updated successfully. You can now sign in.",
                "#15803d"
            );

            resetForm.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 2000);

        } catch (error) {
            showMessage(
                "Unable to update your password. Check your connection and try again.",
                "#b91c1c"
            );
        } finally {
            resetButton.disabled = false;
            resetButton.textContent = "Update Password";
        }
    });
});