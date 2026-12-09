const db = window.jsHubSupabase;

const API_BASE_URL = `${window.location.protocol}//${window.location.hostname}:3000`;

const userForm = document.getElementById("userForm");
const statusMessage = document.getElementById("statusMessage");
const usersTableBody = document.getElementById("usersTableBody");


// Function to get administrator session
async function getAdminSession() {
    const { data, error } = await db.auth.getSession();

    if (error) throw error;

    if (!data.session) {
        throw new Error("No active session found. Please sign in as an administrator first.");
    }

    return data.session;
}


// Load registered users
async function loadUsers() {
    try {
        usersTableBody.innerHTML = `
            <tr>
                <td colspan="3">Loading users...</td>
            </tr>
        `;

        const session = await getAdminSession();

        const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${session.access_token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Failed to load users.");
        }

        // Accept either an array or an object containing users
        const users = Array.isArray(result)
            ? result
            : result.users || result.data || [];

        if (!users.length) {
            usersTableBody.innerHTML = `
                <tr>
                    <td colspan="3">No users found.</td>
                </tr>
            `;
            return;
        }

        usersTableBody.innerHTML = "";

        users.forEach(user => {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            const emailCell = document.createElement("td");
            const roleCell = document.createElement("td");

            nameCell.textContent = user.fullName || user.full_name || user.name || "Unnamed";
            emailCell.textContent = user.email || "No email";
            roleCell.textContent = user.role || "Unassigned";

            row.appendChild(nameCell);
            row.appendChild(emailCell);
            row.appendChild(roleCell);

            usersTableBody.appendChild(row);
        });

    } catch (error) {
        usersTableBody.innerHTML = `
            <tr>
                <td colspan="3"></td>
            </tr>
        `;

        usersTableBody.querySelector("td").textContent = error.message;
    }
}


// Invite a new user
userForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = userForm.querySelector("button");

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const role = document.getElementById("role").value;

    try {
        button.disabled = true;
        button.textContent = "Sending invitation...";
        statusMessage.textContent = "Processing invitation...";

        const session = await getAdminSession();

        const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${session.access_token}`
            },
            body: JSON.stringify({
                fullName,
                email,
                role
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to invite user.");
        }

        statusMessage.textContent = result.message || "Invitation sent successfully!";
        statusMessage.style.color = "green";

        userForm.reset();

        // Refresh the registered users table
        await loadUsers();

    } catch (error) {
        statusMessage.textContent = error.message;
        statusMessage.style.color = "red";
    } finally {
        button.disabled = false;
        button.textContent = "Invite User";
    }
});


// Load users when the page opens
loadUsers();