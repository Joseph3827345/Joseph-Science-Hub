// JOSEPH SCIENCE HUB
// Administrator Contact Messages

const db = window.jsHubSupabase;

// Verify administrator access
async function verifyAdmin() {
    const { data: sessionData, error: sessionError } =
        await db.auth.getSession();

    if (sessionError) throw sessionError;

    const user = sessionData.session?.user;

    if (!user) {
        alert("Please sign in first.");
        window.location.href = "login.html";
        return false;
    }

    const { data: roleData, error: roleError } = await db
        .from("lms_user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

    if (roleError) throw roleError;

    if (roleData?.role !== "admin") {
        alert("Access denied. Administrators only.");
        window.location.href = "index.html";
        return false;
    }

    return true;
}

// Load contact messages
async function loadMessages() {
    const messageList = document.getElementById("messageList");
    const messageStatus = document.getElementById("messageStatus");

    messageList.textContent = "Loading messages...";
    messageStatus.textContent = "";

    try {
        const { data: messages, error } = await db
            .from("contact_messages")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        // Update statistics
        document.getElementById("totalMessages").textContent =
            messages.length;

        document.getElementById("newMessages").textContent =
            messages.filter(m => m.status === "new").length;

        document.getElementById("readMessages").textContent =
            messages.filter(m => m.status === "read").length;

        document.getElementById("repliedMessages").textContent =
            messages.filter(m => m.status === "replied").length;

        messageList.replaceChildren();

        if (messages.length === 0) {
            const empty = document.createElement("div");
            empty.className = "message-empty";
            empty.textContent = "No visitor enquiries received yet.";
            messageList.appendChild(empty);
            return;
        }

        messages.forEach(message => {
            const card = document.createElement("article");
            card.className = "message-card";

            const heading = document.createElement("h3");
            heading.textContent = message.subject;

            const name = document.createElement("p");
            name.textContent = "Name: " + message.full_name;

            const email = document.createElement("p");
            email.textContent = "Email: " + message.email;

            const date = document.createElement("p");
            date.textContent = "Received: " +
                new Date(message.created_at).toLocaleString();

            const status = document.createElement("p");
            status.className = "status-" + message.status;
            status.textContent = "Status: " + message.status.toUpperCase();

            const content = document.createElement("p");
            content.textContent = "Message: " + message.message;

            const actions = document.createElement("div");
            actions.className = "message-actions";

            // Mark as read
            if (message.status === "new") {
                const readButton = document.createElement("button");
                readButton.textContent = "Mark as Read";
                readButton.addEventListener("click", () =>
                    updateMessage(message.id, "read")
                );
                actions.appendChild(readButton);
            }

            // Mark as replied
            if (message.status !== "replied") {
                const replyButton = document.createElement("button");
                replyButton.textContent = "Mark as Replied";
                replyButton.addEventListener("click", () =>
                    updateMessage(message.id, "replied")
                );
                actions.appendChild(replyButton);
            }
            // Reply by email
            const emailButton = document.createElement("button");
            emailButton.textContent = "Reply by Email";
            emailButton.addEventListener("click", () => {
                window.location.href =
                    "mailto:" + encodeURIComponent(message.email) +
                    "?subject=" + encodeURIComponent(
                        "Re: " + message.subject
                    );
            });

            actions.appendChild(emailButton);

            // Delete message
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteMessage(message.id);
            });

            actions.appendChild(deleteButton);

            card.append(
                heading,
                name,
                email,
                date,
                status,
                content,
                actions
            );

            messageList.appendChild(card);
        });

    } catch (error) {
        console.error("Messages loading error:", error);

        messageStatus.textContent =
            "Unable to load messages: " + error.message;

        messageList.textContent = "";
    }
}

// Update message status
async function updateMessage(id, newStatus) {
    try {
        const { error } = await db
            .from("contact_messages")
            .update({ status: newStatus })
            .eq("id", id);

        if (error) throw error;

        await loadMessages();

    } catch (error) {
        alert("Unable to update message: " + error.message);
    }
}

// Delete message
async function deleteMessage(id) {
    if (!confirm("Are you sure you want to delete this message?")) {
        return;
    }

    try {
        const { error } = await db
            .from("contact_messages")
            .delete()
            .eq("id", id);

        if (error) throw error;

        alert("Message deleted successfully.");

        await loadMessages();

    } catch (error) {
        alert("Unable to delete message: " + error.message);
    }
}

// Administrator logout
document.getElementById("logoutBtn").addEventListener(
    "click",
    async () => {
        const { error } = await db.auth.signOut();

        if (error) {
            alert("Logout failed: " + error.message);
            return;
        }

        window.location.href = "login.html";
    }
);

// Start dashboard
async function startMessagesDashboard() {
    try {
        const authorized = await verifyAdmin();

        if (authorized) {
            await loadMessages();
        }
    } catch (error) {
        console.error("Administrator verification error:", error);
        alert("Unable to verify administrator access: " + error.message);
    }
}

startMessagesDashboard();