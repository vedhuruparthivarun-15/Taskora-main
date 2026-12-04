
document.addEventListener("DOMContentLoaded", () => {

    // LOGIN
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const email = document.getElementById("loginEmail")?.value.trim();
            const password = document.getElementById("loginPassword")?.value;
            const message = document.getElementById("loginMessage");

            try {
                message.textContent = "Logging in...";
                message.style.color = "#2563EB";

                const result = await apiRequest("/auth/login", "POST", {
                    email,
                    password
                });

                if (!result.token) {
                    throw new Error("Login response did not contain a token.");
                }

                saveAuth(result.token, result.user);

                message.textContent = "Login successful!";
                message.style.color = "green";

                window.location.href = "dashboard/dashboard.html";

            } catch (error) {
                message.textContent = error.message || "Login failed.";
                message.style.color = "red";
            }
        });
    }

    // REGISTRATION
    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        registerForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const name = document.getElementById("registerName")?.value.trim();
            const email = document.getElementById("registerEmail")?.value.trim();
            const password = document.getElementById("registerPassword")?.value;
            const confirmPassword = document.getElementById("confirmPassword")?.value;
            const message = document.getElementById("registerMessage");

            if (!name || !email || !password) {
                message.textContent = "Please fill in all required fields.";
                message.style.color = "red";
                return;
            }

            if (confirmPassword !== undefined && password !== confirmPassword) {
                message.textContent = "Passwords do not match.";
                message.style.color = "red";
                return;
            }

            try {
                message.textContent = "Creating your account...";
                message.style.color = "#2563EB";

                const result = await apiRequest("/auth/register", "POST", {
                    name,
                    email,
                    password
                });

                message.textContent =
                    result.message || "Registration successful!";

                message.style.color = "green";

                registerForm.reset();

            } catch (error) {
                message.textContent =
                    error.message || "Registration failed.";

                message.style.color = "red";
            }
        });
    }

});
