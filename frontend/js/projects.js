
document.addEventListener("DOMContentLoaded", () => {

    const projectForm = document.getElementById("projectForm");
    const projectList = document.getElementById("projectList");
    const projectMessage = document.getElementById("projectMessage");
    const projectSearch = document.getElementById("projectSearch");

    const projectNameInput = document.getElementById("projectName");
    const projectDescriptionInput = document.getElementById("projectDescription");

    let projects = [];

    // Load Projects
    async function loadProjects() {

        try {

            const result = await apiRequest("/projects");

            projects = result.projects || [];

            displayProjects(projects);
            updateProjectStats();

        } catch (error) {

            console.error("Project loading error:", error);

            if (projectList) {
                projectList.innerHTML = "<p>Unable to load projects.</p>";
            }
        }
    }

    // Display Projects
    function displayProjects(projectData) {

        if (!projectList) return;

        projectList.innerHTML = "";

        if (projectData.length === 0) {

            projectList.innerHTML =
                "<p class='empty-message'>No projects found. Create your first project!</p>";

            return;
        }

        projectData.forEach(project => {

            const card = document.createElement("div");
            card.className = "project-card";

            const title = document.createElement("h3");
            title.textContent = project.name || "Untitled Project";

            const description = document.createElement("p");
            description.textContent =
                project.description || "No description available.";

            const status = document.createElement("span");
            status.className = "status-badge";
            status.textContent = project.status || "Active";

            const editButton = document.createElement("button");
            editButton.className = "primary-btn";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", () => {
                editProject(project);
            });

            const deleteButton = document.createElement("button");
            deleteButton.className = "danger-btn";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteProject(project.id);
            });

            const actions = document.createElement("div");
            actions.className = "project-card-actions";

            actions.append(editButton, deleteButton);

            card.append(title, description, status, actions);

            projectList.appendChild(card);
        });
    }

    // Update Project Statistics
    function updateProjectStats() {

        const total = document.getElementById("projectCount");
        const active = document.getElementById("activeProjectCount");
        const completed = document.getElementById("completedProjectCount");

        if (total) {
            total.textContent = projects.length;
        }

        if (active) {
            active.textContent = projects.filter(
                project => project.status !== "Completed"
            ).length;
        }

        if (completed) {
            completed.textContent = projects.filter(
                project => project.status === "Completed"
            ).length;
        }
    }

    // Create Project
    if (projectForm) {

        projectForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            const name = projectNameInput.value.trim();
            const description = projectDescriptionInput.value.trim();

            if (!name) {
                showMessage("Please enter a project name.", "red");
                return;
            }

            try {

                const result = await apiRequest("/projects", "POST", {
                    name: name,
                    description: description
                });

                showMessage(
                    result.message || "Project created successfully!",
                    "green"
                );

                projectForm.reset();

                await loadProjects();

            } catch (error) {

                showMessage(
                    error.message || "Unable to create project.",
                    "red"
                );
            }
        });
    }

    // Show Message
    function showMessage(message, color) {

        if (!projectMessage) return;

        projectMessage.textContent = message;
        projectMessage.style.color = color;
    }

    // Edit Project
    async function editProject(project) {

        const newName = prompt("Enter new project name:", project.name);

        if (newName === null) return;

        if (!newName.trim()) {
            alert("Project name cannot be empty.");
            return;
        }

        const newDescription = prompt(
            "Enter new project description:",
            project.description || ""
        );

        if (newDescription === null) return;

        try {

            const result = await apiRequest(
                `/projects/${project.id}`,
                "PUT",
                {
                    name: newName.trim(),
                    description: newDescription.trim()
                }
            );

            alert(result.message || "Project updated successfully!");

            await loadProjects();

        } catch (error) {

            alert(error.message || "Unable to update project.");
        }
    }

    // Delete Project
    async function deleteProject(projectId) {

        const confirmed = confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) return;

        try {

            await apiRequest(`/projects/${projectId}`, "DELETE");

            alert("Project deleted successfully!");

            await loadProjects();

        } catch (error) {

            alert(error.message || "Unable to delete project.");
        }
    }

    // Search Projects
    if (projectSearch) {

        projectSearch.addEventListener("input", () => {

            const searchText = projectSearch.value.toLowerCase().trim();

            const filteredProjects = projects.filter(project => {

                const name = (project.name || "").toLowerCase();
                const description = (project.description || "").toLowerCase();

                return name.includes(searchText) ||
                       description.includes(searchText);
            });

            displayProjects(filteredProjects);
        });
    }

    // Initial Load
    loadProjects();

});
