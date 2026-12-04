
const API_BASE_URL = "https://taskora-main.onrender.com/api";

// Common function for communicating with the backend
async function apiRequest(endpoint, method = "GET", data = null) {
    const token = localStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json"
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const options = {
        method: method,
        headers: headers
    };

    if (data !== null) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`,
            options
        );

        const contentType = response.headers.get("content-type");

        let result = {};

        if (contentType && contentType.includes("application/json")) {
            result = await response.json();
        } else {
            const text = await response.text();
            result = { message: text };
        }

        if (!response.ok) {
            throw new Error(
                result.message || result.error || `Request failed: ${response.status}`
            );
        }

        return result;

    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
}

// Save login information
function saveAuth(token, user) {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
}

// Get logged-in user
function getCurrentUser() {
    const user = localStorage.getItem("user");

    return user ? JSON.parse(user) : null;
}

// Check whether a user is logged in
function isLoggedIn() {
    return Boolean(localStorage.getItem("token"));
}

// Remove login information
function clearAuth() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
}
