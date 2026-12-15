// JOSEPH SCIENCE HUB
// Administrator Dashboard

const db = window.jsHubSupabase;
// Administrator responsive navigation
const adminMenuToggle = document.getElementById("adminMenuToggle");
const adminSidebar = document.querySelector(".sidebar");

adminMenuToggle.addEventListener("click", () => {
    let isOpen;

    if (window.innerWidth <= 768) {
        adminSidebar.classList.toggle("active");
        isOpen = adminSidebar.classList.contains("active");
    } else {
        adminSidebar.classList.toggle("collapsed");
        isOpen = !adminSidebar.classList.contains("collapsed");
    }

    adminMenuToggle.setAttribute("aria-expanded", isOpen);
});

// Close mobile menu after selecting a navigation link
adminSidebar.querySelectorAll("nav a").forEach(link => {
    link.addEventListener("click", () => {
        if (window.innerWidth <= 768) {
            adminSidebar.classList.remove("active");
            adminMenuToggle.setAttribute("aria-expanded", "false");
        }
    });
});

   
// Close mobile menu after selecting a navigation link
adminSidebar.querySelectorAll("nav a").forEach(link => {
    link.addEventListener("click", () => {
        if (window.innerWidth <= 768) {
            adminSidebar.classList.remove("active");
            adminMenuToggle.setAttribute("aria-expanded", "false");
            adminMenuToggle.innerHTML = '<i class="fas fa-bars"></i>';
        }
    });
});

async function loadDashboard() {
    try {
        // Check the currently signed-in user
        const { data: sessionData, error: sessionError } =
            await db.auth.getSession();

        if (sessionError) throw sessionError;

        const user = sessionData.session?.user;

        if (!user) {
            alert("Please sign in to access the administrator dashboard.");
            return;
        }

        // Verify administrator permissions
        const { data: roleData, error: roleError } = await db
            .from("lms_user_roles")
            .select("role")
            .eq("user_id", user.id)
            .maybeSingle();

        if (roleError) throw roleError;

        if (roleData?.role !== "admin") {
            alert("Access denied. Administrator permissions are required.");
            return;
        }

        // Count students
        const { count: students, error: studentError } = await db
            .from("lms_user_roles")
            .select("*", { count: "exact", head: true })
            .eq("role", "student");

        if (studentError) throw studentError;

        // Count teachers
        const { count: teachers, error: teacherError } = await db
            .from("lms_user_roles")
            .select("*", { count: "exact", head: true })
            .eq("role", "teacher");

        if (teacherError) throw teacherError;

        // Count courses
        const { count: courses, error: courseError } = await db
            .from("lms_courses")
            .select("*", { count: "exact", head: true });

        if (courseError) throw courseError;

        // Count assignments
        const { count: assignments, error: assignmentError } = await db
            .from("lms_assignments")
            .select("*", { count: "exact", head: true });

        if (assignmentError) throw assignmentError;

        // Count contact enquiries
const { count: enquiries, error: enquiryError } = await db
    .from("contact_messages")
    .select("*", { count: "exact", head: true });

if (enquiryError) throw enquiryError;

// Count unread contact enquiries
const { count: unreadMessages, error: unreadError } = await db
    .from("contact_messages")
    .select("*", { count: "exact", head: true })
    .eq("status", "new");

if (unreadError) throw unreadError;

        // Display database statistics
        document.getElementById("totalStudents").textContent = students ?? 0;
        document.getElementById("totalTeachers").textContent = teachers ?? 0;
        document.getElementById("totalCourses").textContent = courses ?? 0;
        document.getElementById("totalAssignments").textContent = assignments ?? 0;
        document.getElementById("totalEnquiries").textContent = enquiries ?? 0;
        // Update unread messages notification badge
const unreadBadge = document.getElementById("unreadMessagesBadge");

if (unreadBadge) {
    unreadBadge.textContent = unreadMessages ?? 0;
    unreadBadge.hidden = !unreadMessages;
}

        // Load the five most recent contact enquiries
const { data: recentEnquiries, error: recentError } = await db
    .from("contact_messages")
    .select("full_name, subject, created_at, status")
    .order("created_at", { ascending: false })
    .limit(5);

if (recentError) throw recentError;

const recentContainer = document.getElementById("recentEnquiries");
recentContainer.replaceChildren();

if (recentEnquiries.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "No contact enquiries received yet.";
    recentContainer.appendChild(emptyMessage);
} else {
    recentEnquiries.forEach(message => {
        const item = document.createElement("div");
        item.className = "recent-enquiry-item";

        const heading = document.createElement("h3");
        heading.textContent = message.subject;

        const details = document.createElement("p");
        details.textContent =
            message.full_name + " | " +
            new Date(message.created_at).toLocaleString();

        const status = document.createElement("p");
        status.textContent = "Status: " + message.status.toUpperCase();

        item.append(heading, details, status);
        recentContainer.appendChild(item);
    });
}
        console.log("Administrator dashboard loaded successfully.");

    } catch (error) {
        console.error("Dashboard error:", error.message);
        alert("Unable to load dashboard data: " + error.message);
    }
}

// Sign out
document.getElementById("logoutBtn").addEventListener("click", async () => {
    const { error } = await db.auth.signOut();

    if (error) {
        alert("Sign out failed: " + error.message);
        return;
    }

    window.location.href = "login.html";
});

// Load dashboard
loadDashboard();