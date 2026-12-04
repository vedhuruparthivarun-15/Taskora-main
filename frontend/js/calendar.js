
document.addEventListener("DOMContentLoaded", async () => {

    const calendarDays = document.getElementById("calendarDays");
    const calendarMonthYear = document.getElementById("calendarMonthYear");
    const calendarTasks = document.getElementById("calendarTasks");

    const prevMonthButton = document.getElementById("prevMonth");
    const nextMonthButton = document.getElementById("nextMonth");
    const todayButton = document.getElementById("todayBtn");

    let currentDate = new Date();
    let tasks = [];
    let projects = [];

    // FORMAT DATE
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // LOAD TASKS AND PROJECTS
    async function loadTasks() {
        try {
            const [taskResult, projectResult] = await Promise.all([
                apiRequest("/tasks"),
                apiRequest("/projects")
            ]);

            tasks = taskResult.tasks || [];
            projects = projectResult.projects || [];

            updateCalendarStats();
            renderCalendar();
            displayUpcomingTasks();

        } catch (error) {
            console.error("Calendar loading error:", error);

            if (calendarTasks) {
                calendarTasks.textContent = "Unable to load calendar tasks.";
            }

            if (calendarDays) {
                calendarDays.textContent = "Unable to load calendar.";
            }
        }
    }

    // GET PROJECT NAME
    function getProjectName(projectId) {
        const project = projects.find(
            item => String(item.id) === String(projectId)
        );

        return project ? project.name : "No Project";
    }

    // UPDATE STATISTICS
    function updateCalendarStats() {
        const today = formatDate(new Date());

        const upcoming = tasks.filter(task =>
            task.due_date &&
            task.due_date.slice(0, 10) >= today &&
            task.status !== "Completed"
        ).length;

        const todayTasks = tasks.filter(task =>
            task.due_date &&
            task.due_date.slice(0, 10) === today
        ).length;

        const overdue = tasks.filter(task =>
            task.due_date &&
            task.due_date.slice(0, 10) < today &&
            task.status !== "Completed"
        ).length;

        document.getElementById("upcomingTaskCount").textContent = upcoming;
        document.getElementById("todayTaskCount").textContent = todayTasks;
        document.getElementById("overdueTaskCount").textContent = overdue;
    }

    // RENDER CALENDAR
    function renderCalendar() {
        if (!calendarDays || !calendarMonthYear) return;

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        const firstDay = new Date(year, month, 1).getDay();
        const lastDate = new Date(year, month + 1, 0).getDate();

        calendarMonthYear.textContent =
            currentDate.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric"
            });

        calendarDays.innerHTML = "";

        const today = formatDate(new Date());

        // EMPTY DAYS
        for (let i = 0; i < firstDay; i++) {
            const emptyDay = document.createElement("div");
            emptyDay.className = "calendar-day empty";
            calendarDays.appendChild(emptyDay);
        }

        // CALENDAR DATES
        for (let day = 1; day <= lastDate; day++) {

            const date = new Date(year, month, day);
            const dateString = formatDate(date);

            const dayElement = document.createElement("div");
            dayElement.className = "calendar-day";

            if (dateString === today) {
                dayElement.classList.add("today");
            }

            const number = document.createElement("span");
            number.className = "day-number";
            number.textContent = day;

            dayElement.appendChild(number);

            // GET TASKS FOR THIS DATE
            const dayTasks = tasks.filter(task =>
                task.due_date &&
                task.due_date.slice(0, 10) === dateString
            );

            // CHECK OVERDUE TASKS
            const hasOverdueTask = dayTasks.some(task =>
                dateString < today && task.status !== "Completed"
            );

            if (hasOverdueTask) {
                dayElement.classList.add("overdue");
            }

            // DISPLAY FIRST THREE TASKS
            dayTasks.slice(0, 3).forEach(task => {

                const taskElement = document.createElement("div");

                taskElement.className =
                    "calendar-task " +
                    (task.status === "Completed"
                        ? "completed"
                        : dateString < today
                            ? "overdue"
                            : task.status === "In Progress"
                                ? "in-progress"
                                : "pending");

                taskElement.textContent = task.title || "Untitled Task";

                taskElement.title =
                    `${task.title} | ${getProjectName(task.project_id)} | ${task.status}`;

                dayElement.appendChild(taskElement);
            });

            // SHOW REMAINING TASK COUNT
            if (dayTasks.length > 3) {
                const more = document.createElement("div");
                more.className = "calendar-more";
                more.textContent = `+${dayTasks.length - 3} more`;

                dayElement.appendChild(more);
            }

            calendarDays.appendChild(dayElement);
        }
    }

    // DISPLAY UPCOMING TASKS
    function displayUpcomingTasks() {
        if (!calendarTasks) return;

        calendarTasks.innerHTML = "";

        const today = formatDate(new Date());

        const upcomingTasks = tasks
            .filter(task =>
                task.due_date &&
                task.due_date.slice(0, 10) >= today &&
                task.status !== "Completed"
            )
            .sort((a, b) =>
                a.due_date.localeCompare(b.due_date)
            );

        if (upcomingTasks.length === 0) {
            calendarTasks.textContent = "No upcoming tasks.";
            return;
        }

        upcomingTasks.forEach(task => {

            const item = document.createElement("div");
            item.className = "upcoming-task-item";

            const title = document.createElement("h3");
            title.textContent = task.title || "Untitled Task";

            const date = document.createElement("p");
            date.textContent =
                `Due: ${task.due_date.slice(0, 10)}`;

            const project = document.createElement("p");
            project.textContent =
                `Project: ${getProjectName(task.project_id)}`;

            const status = document.createElement("span");
            status.className = "status-badge";
            status.textContent = task.status || "Pending";

            item.append(title, date, project, status);

            calendarTasks.appendChild(item);
        });
    }

    // PREVIOUS MONTH
    if (prevMonthButton) {
        prevMonthButton.addEventListener("click", () => {
            currentDate = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth() - 1,
                1
            );

            renderCalendar();
        });
    }

    // NEXT MONTH
    if (nextMonthButton) {
        nextMonthButton.addEventListener("click", () => {
            currentDate = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth() + 1,
                1
            );

            renderCalendar();
        });
    }

    // TODAY
    if (todayButton) {
        todayButton.addEventListener("click", () => {
            currentDate = new Date();
            renderCalendar();
        });
    }

    // INITIAL LOAD
    await loadTasks();

});
