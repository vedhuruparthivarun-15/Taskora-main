
document.addEventListener("DOMContentLoaded", () => {

    const taskForm = document.getElementById("taskForm");
    const taskList = document.getElementById("taskList");
    const taskMessage = document.getElementById("taskMessage");

    const taskSearch = document.getElementById("taskSearch");
    const taskStatusFilter = document.getElementById("taskStatusFilter");
    const taskProjectFilter = document.getElementById("taskProjectFilter");

    let tasks = [];
    let projects = [];

    // LOAD TASKS AND PROJECTS
    async function loadData() {
        try {
            const [taskResult, projectResult] = await Promise.all([
                apiRequest("/tasks"),
                apiRequest("/projects")
            ]);

            tasks = taskResult.tasks || [];
            projects = projectResult.projects || [];

            populateProjectOptions();
            updateTaskStats();
            filterTasks();

        } catch (error) {
            console.error("Task loading error:", error);

            if (taskList) {
                taskList.textContent = "Unable to load tasks.";
            }
        }
    }

    // DISPLAY TASKS
    function displayTasks(taskData) {
        if (!taskList) return;

        taskList.innerHTML = "";

        if (taskData.length === 0) {
            taskList.textContent = "No tasks found.";
            return;
        }

        taskData.forEach(task => {

            const row = document.createElement("div");
            row.className = "task-row";

            const title = document.createElement("h3");
            title.textContent = task.title || "Untitled Task";

            const description = document.createElement("p");
            description.textContent = task.description || "No description";

            const project = projects.find(
                item => String(item.id) === String(task.project_id)
            );

            const projectName = document.createElement("p");
            projectName.textContent = project
                ? `Project: ${project.name}`
                : "No project";

            const dueDate = document.createElement("p");
            dueDate.textContent = task.due_date
                ? `Due: ${task.due_date}`
                : "No due date";

            const statusSelect = document.createElement("select");

            ["Pending", "In Progress", "Completed"].forEach(value => {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = value;
                statusSelect.appendChild(option);
            });

            statusSelect.value = task.status || "Pending";

            statusSelect.addEventListener("change", async () => {
                await updateTask(task.id, {
                    status: statusSelect.value
                });
            });

            // EDIT BUTTON
            const editButton = document.createElement("button");
            editButton.className = "primary-btn";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", () => {
                editTask(task);
            });

            // DELETE BUTTON
            const deleteButton = document.createElement("button");
            deleteButton.className = "danger-btn";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteTask(task.id);
            });

            row.append(
                title,
                description,
                projectName,
                dueDate,
                statusSelect,
                editButton,
                deleteButton
            );

            taskList.appendChild(row);
        });
    }

    // UPDATE STATISTICS
    function updateTaskStats() {
        const total = document.getElementById("totalTaskCount");
        const pending = document.getElementById("pendingTaskCount");
        const progress = document.getElementById("progressTaskCount");
        const completed = document.getElementById("completedTaskCount");

        if (total) total.textContent = tasks.length;

        if (pending) {
            pending.textContent = tasks.filter(
                task => task.status === "Pending"
            ).length;
        }

        if (progress) {
            progress.textContent = tasks.filter(
                task => task.status === "In Progress"
            ).length;
        }

        if (completed) {
            completed.textContent = tasks.filter(
                task => task.status === "Completed"
            ).length;
        }
    }

    // POPULATE PROJECT DROPDOWNS
    function populateProjectOptions() {
        const projectSelect = document.getElementById("taskProject");

        if (projectSelect) {
            projectSelect.innerHTML =
                '<option value="">Select Project</option>';

            projects.forEach(project => {
                const option = document.createElement("option");
                option.value = project.id;
                option.textContent = project.name;
                projectSelect.appendChild(option);
            });
        }

        if (taskProjectFilter) {
            const currentValue = taskProjectFilter.value;

            taskProjectFilter.innerHTML =
                '<option value="">All Projects</option>';

            projects.forEach(project => {
                const option = document.createElement("option");
                option.value = project.id;
                option.textContent = project.name;
                taskProjectFilter.appendChild(option);
            });

            taskProjectFilter.value = currentValue;
        }
    }

    // CREATE TASK
    if (taskForm) {
        taskForm.addEventListener("submit", async event => {
            event.preventDefault();

            const title = document.getElementById("taskTitle").value.trim();
            const description =
                document.getElementById("taskDescription").value.trim();

            const projectId =
                document.getElementById("taskProject").value;

            const dueDate =
                document.getElementById("taskDueDate").value;

            const status =
                document.getElementById("taskStatus").value;

            try {
                const result = await apiRequest("/tasks", "POST", {
                    title,
                    description,
                    project_id: projectId ? Number(projectId) : null,
                    due_date: dueDate || null,
                    status
                });

                if (taskMessage) {
                    taskMessage.textContent =
                        result.message || "Task created successfully!";

                    taskMessage.style.color = "green";
                }

                taskForm.reset();

                await loadData();

            } catch (error) {
                if (taskMessage) {
                    taskMessage.textContent =
                        error.message || "Unable to create task.";

                    taskMessage.style.color = "red";
                }
            }
        });
    }

    // EDIT TASK
    async function editTask(task) {

        const newTitle = prompt("Enter task title:", task.title);

        if (newTitle === null) return;

        if (!newTitle.trim()) {
            alert("Task title cannot be empty.");
            return;
        }

        const newDescription = prompt(
            "Enter task description:",
            task.description || ""
        );

        if (newDescription === null) return;

        const newDueDate = prompt(
            "Enter due date (YYYY-MM-DD), or leave empty:",
            task.due_date || ""
        );

        if (newDueDate === null) return;

        await updateTask(task.id, {
            title: newTitle.trim(),
            description: newDescription.trim(),
            due_date: newDueDate.trim() || null
        });
    }

    // UPDATE TASK
    async function updateTask(taskId, data) {
        try {
            await apiRequest(`/tasks/${taskId}`, "PUT", data);
            await loadData();

        } catch (error) {
            alert(error.message || "Unable to update task.");
            await loadData();
        }
    }

    // DELETE TASK
    async function deleteTask(taskId) {

        if (!confirm("Are you sure you want to delete this task?")) {
            return;
        }

        try {
            await apiRequest(`/tasks/${taskId}`, "DELETE");
            await loadData();

        } catch (error) {
            alert(error.message || "Unable to delete task.");
        }
    }

    // SEARCH AND FILTER
    function filterTasks() {
        let filteredTasks = [...tasks];

        if (taskSearch) {
            const searchText = taskSearch.value.toLowerCase();

            filteredTasks = filteredTasks.filter(task =>
                (task.title || "").toLowerCase().includes(searchText)
            );
        }

        if (taskStatusFilter && taskStatusFilter.value) {
            filteredTasks = filteredTasks.filter(
                task => task.status === taskStatusFilter.value
            );
        }

        if (taskProjectFilter && taskProjectFilter.value) {
            filteredTasks = filteredTasks.filter(
                task => String(task.project_id) === taskProjectFilter.value
            );
        }

        displayTasks(filteredTasks);
    }

    if (taskSearch) {
        taskSearch.addEventListener("input", filterTasks);
    }

    if (taskStatusFilter) {
        taskStatusFilter.addEventListener("change", filterTasks);
    }

    if (taskProjectFilter) {
        taskProjectFilter.addEventListener("change", filterTasks);
    }

    // INITIAL LOAD
    loadData();

});
