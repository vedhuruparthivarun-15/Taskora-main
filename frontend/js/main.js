
document.addEventListener("DOMContentLoaded", () => {

    // Logout functionality
    const logoutButton = document.getElementById("logout");

    if (logoutButton) {
        logoutButton.addEventListener("click", (event) => {
            event.preventDefault();

            clearAuth();

            window.location.href = "../login.html";
        });
    }

    // Display logged-in user's name if available
    const user = getCurrentUser();

    const userNameElements = document.querySelectorAll(
        "#userName, #displayName"
    );

    if (user) {
        userNameElements.forEach((element) => {
            element.textContent = user.name || "User";
        });
    }

    // Highlight the active sidebar link
    const currentPage = window.location.pathname.split("/").pop();

    document.querySelectorAll(".sidebar a").forEach((link) => {
        const linkPage = link.getAttribute("href");

        if (linkPage && linkPage.split("/").pop() === currentPage) {
            link.classList.add("active");
        }
    });

});
