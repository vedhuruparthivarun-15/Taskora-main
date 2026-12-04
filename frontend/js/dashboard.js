
document.addEventListener("DOMContentLoaded", async () => {

    // Dashboard Elements
    const totalProjectsElement = document.getElementById("totalProjects");
    const totalTasksElement = document.getElementById("totalTasks");
    const completedTasksElement = document.getElementById("completedTasks");
    const pendingTasksElement = document.getElementById("pendingTasks");

    const userNameElement = document.getElementById("userName");
    const sidebarUserNameElement = document.getElementById("sidebarUserName");
    const recentTasksElement = document.getElementById("recentTasks");

    // Load User Information
    const currentUser = getCurrentUser();

    if (currentUser) {
        const name = currentUser.name || "User";

        if (userNameElement) {
            userNameElement.textContent = name;
        }

        if (sidebarUserNameElement) {
            sidebarUserNameElement.textContent = name;
        }
    }

    try {

        // Fetch Tasks and Projects
        const [taskResult, projectResult] = await Promise.all([
            apiRequest("/tasks"),
            apiRequest("/projects")
        ]);

        const tasks = taskResult.tasks || [];
        const projects = projectResult.projects || [];

        // Calculate Statistics
        const completedTasks = tasks.filter(
            task => task.status === "Completed"
        ).length;

        const pendingTasks = tasks.filter(
            task => task.status === "Pending"
        ).length;

        // Update Dashboard Statistics
        if (totalProjectsElement) {
            totalProjectsElement.textContent = projects.length;
        }

        if (totalTasksElement) {
            totalTasksElement.textContent = tasks.length;
        }

        if (completedTasksElement) {
            completedTasksElement.textContent = completedTasks;
        }

        if (pendingTasksElement) {
            pendingTasksElement.textContent = pendingTasks;
        }

        // Display Recent Tasks
        if (recentTasksElement) {

            if (tasks.length === 0) {
                recentTasksElement.innerHTML = `
                    <div class="empty-state">
                        <h3>No Tasks Yet</h3>
                        <p>Create your first task to see it here.</p>
                    </div>
                `;
            } else {

                const recentTasks = [...tasks]
                    .sort((a, b) =>
                        new Date(b.created_at || 0) -
                        new Date(a.created_at || 0)
                    )
                    .slice(0, 5);

                recentTasksElement.innerHTML = recentTasks.map(task => {

                    const title = String(task.title || "Untitled Task")
                        .replace(/&/g, "&amp;")
                        .replace(/</g, "&lt;")
                        .replace(/>/g, "&gt;")
                        .replace(/"/g, "&quot;")
                        .replace(/'/g, "&#039;");

                    let statusClass = "status-pending";

                    if (task.status === "Completed") {
                        statusClass = "status-completed";
                    } else if (task.status === "In Progress") {
                        statusClass = "status-progress";
                    }

                    return `
                        <div class="activity-item">
                            <div class="activity-dot"></div>

                            <div class="activity-content">
                                <p><strong>${title}</strong></p>
                                <span class="status ${statusClass}">
                                    ${task.status || "Pending"}
                                </span>
                            </div>
                        </div>
                    `;

                }).join("");
            }
        }

    } catch (error) {

        console.error("Dashboard loading error:", error);

        if (recentTasksElement) {
            recentTasksElement.innerHTML = `
                <div class="empty-state">
                    <h3>Unable to Load Tasks</h3>
                    <p>Please check your connection and try again.</p>
                </div>
            `;
        }
    }

});
