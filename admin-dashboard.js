// JOSEPH SCIENCE HUB
// Administrator Dashboard

const db = window.jsHubSupabase;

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

        // Display database statistics
        document.getElementById("totalStudents").textContent = students ?? 0;
        document.getElementById("totalTeachers").textContent = teachers ?? 0;
        document.getElementById("totalCourses").textContent = courses ?? 0;
        document.getElementById("totalAssignments").textContent = assignments ?? 0;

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