
document.addEventListener("DOMContentLoaded", async () => {

    // Analytics Elements
    const totalTasksElement = document.getElementById("totalTasks");
    const completedTasksElement = document.getElementById("completedTasks");
    const pendingTasksElement = document.getElementById("pendingTasks");
    const completionRateElement = document.getElementById("completionRate");

    const progressBar = document.getElementById("progressBar");
    const progressLabel = document.getElementById("progressLabel");

    // Load Analytics Data
    async function loadAnalytics() {

        try {

            const result = await apiRequest("/tasks");
            const tasks = result.tasks || [];

            // Calculate Statistics
            const totalTasks = tasks.length;

            const completedTasks = tasks.filter(
                task => task.status === "Completed"
            ).length;

            const pendingTasks = tasks.filter(
                task => task.status === "Pending"
            ).length;

            const completionRate = totalTasks > 0
                ? Math.round((completedTasks / totalTasks) * 100)
                : 0;

            // Update Statistics
            if (totalTasksElement) {
                totalTasksElement.textContent = totalTasks;
            }

            if (completedTasksElement) {
                completedTasksElement.textContent = completedTasks;
            }

            if (pendingTasksElement) {
                pendingTasksElement.textContent = pendingTasks;
            }

            if (completionRateElement) {
                completionRateElement.textContent = `${completionRate}%`;
            }

            // Update Progress Label
            if (progressLabel) {
                progressLabel.textContent = `${completionRate}%`;
            }

            // Update Progress Bar
            if (progressBar) {
                progressBar.style.width = `${completionRate}%`;

                progressBar.setAttribute(
                    "aria-valuenow",
                    completionRate
                );

                progressBar.setAttribute(
                    "aria-valuemin",
                    "0"
                );

                progressBar.setAttribute(
                    "aria-valuemax",
                    "100"
                );
            }

        } catch (error) {

            console.error("Analytics loading error:", error);

            if (completionRateElement) {
                completionRateElement.textContent = "Error";
            }

            if (progressLabel) {
                progressLabel.textContent = "Unable to load";
            }
        }
    }

    await loadAnalytics();

});
