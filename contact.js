const SUPABASE_URL = "https://wirefeacpzgckowtxjdj.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_9KAr-tqOejwCkl9NhBaX4A_kska5gNu";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const submitButton = document.getElementById("submitContact");
        const formStatus = document.getElementById("formStatus");

        const full_name = document.getElementById("full_name").value.trim();
        const email = document.getElementById("email").value.trim();
        const subject = document.getElementById("subject").value.trim();
        const message = document.getElementById("message").value.trim();

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
        formStatus.textContent = "Submitting your message...";

        const { error } = await supabaseClient
            .from("contact_messages")
            .insert([
                {
                    full_name,
                    email,
                    subject,
                    message
                }
            ]);

        if (error) {
            console.error("Contact submission error:", error);
            formStatus.textContent =
                "Sorry, your message could not be sent. Please try again.";
            formStatus.style.color = "#ff6b6b";
        } else {
            formStatus.textContent =
                "Your message has been submitted successfully. Thank you!";
            formStatus.style.color = "#22c55e";

            contactForm.reset();
        }

        submitButton.disabled = false;
        submitButton.textContent = "Send Message";
    });
}