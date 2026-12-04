
document.addEventListener("DOMContentLoaded", async () => {

    const profileForm = document.getElementById("profileForm");
    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");

    const displayName = document.getElementById("displayName");
    const displayEmail = document.getElementById("displayEmail");
    const profileAvatar = document.getElementById("profileAvatar");

    const profileMessage = document.getElementById("profileMessage");

    // Display profile information
    function displayProfile(user) {
        profileName.value = user.name || "";
        profileEmail.value = user.email || "";

        displayName.textContent = user.name || "User Name";
        displayEmail.textContent = user.email || "user@example.com";

        profileAvatar.textContent =
            (user.name || "U").charAt(0).toUpperCase();
    }

    // Load profile from backend
    async function loadProfile() {
        try {
            const result = await apiRequest("/users/me");

            const user = result.user || result;

            localStorage.setItem("user", JSON.stringify(user));

            displayProfile(user);

        } catch (error) {
            console.error("Profile loading error:", error);

            const savedUser = getCurrentUser();

            if (savedUser) {
                displayProfile(savedUser);
            }

            profileMessage.textContent =
                error.message || "Unable to load profile.";

            profileMessage.style.color = "red";
        }
    }

    // Update profile
    if (profileForm) {
        profileForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const name = profileName.value.trim();

            if (!name) {
                profileMessage.textContent =
                    "Please enter your full name.";

                profileMessage.style.color = "red";
                return;
            }

            try {
                const result = await apiRequest(
                    "/users/me",
                    "PUT",
                    { name: name }
                );

                const savedUser = getCurrentUser() || {};

                const updatedUser = result.user || {
                    ...savedUser,
                    name: name
                };

                localStorage.setItem(
                    "user",
                    JSON.stringify(updatedUser)
                );

                displayProfile(updatedUser);

                profileMessage.textContent =
                    result.message || "Profile updated successfully!";

                profileMessage.style.color = "green";

            } catch (error) {
                profileMessage.textContent =
                    error.message || "Unable to update profile.";

                profileMessage.style.color = "red";
            }
        });
    }

    await loadProfile();

});
