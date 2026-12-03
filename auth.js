// dynamically validates login, registration, profile update, and password update forms and fetches data from Flask backend
document.addEventListener("DOMContentLoaded", async () => {

    // RegEx for email and password
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // password must contain at least 8 characters, one lower and upper case letter, one number and one special character
    const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d\s])\S{8,}$/;

    // DISPLAY SUCCESS/ERROR MESSAGE
    function displayMessages(element, messages, isSuccess = false) {
        if (!element) return;
        element.innerHTML = Array.isArray(messages) ? messages.join("<br>") : messages;
        element.classList.toggle("success-banner", isSuccess);
        element.hidden = false;
    }


    // LOGIN ACCOUNT FORM VALIDATION
    const formLogin = document.getElementById("login-form");
    if (formLogin) {
        formLogin.addEventListener("submit", async function(event){

            // prevents default browser form reload to handle validation
            event.preventDefault();

            // assigns variables to input values
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value.trim();
            
            const errorMessage = document.getElementById("error-message");
            
            // clear previous errors
            errorMessage.hidden = true;
            let errors = [];
            
            // Client-side validation
            // checks if email field is empty
            if (!email){
            errors.push("- Email is required.");
            }
            
            else {
                if (!emailRegex.test(email)){
                errors.push("- Please enter a valid email address (ex: jsmith123@email.com).");
                }
            }
            
            // checks if password field is empty
            if (!password) {
                errors.push("- Password is required.");
            }
            
            if (errors.length > 0){
                displayMessages(errorMessage, errors); // displays all errors
                return; // stops execution if invalid data
            }

            // FLASK API call
            try {
                const res = await fetch("/api/login", { // fetches data from web server
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "same-origin",
                    body: JSON.stringify({ email, password })
                });
                const data = await res.json();

                // returns error status
                if (!res.ok) {
                    displayMessages(errorMessage, data.errors || ["- Invalid email or password."]);
                    return;
                }

                displayMessages(errorMessage, ["Signed in successfully! Redirecting..."], true);
                setTimeout(() => {
                    window.location.href = "index.html";
                }, 600);
            } catch (err) {
                displayMessages(errorMessage, ["- Could not connect to server. Make sure Flask is running."]);
            }
        });
    }

    // REGISTER ACCOUNT FORM VALIDATION
    const formRegister = document.getElementById("register-form");
    if (formRegister) {
        formRegister.addEventListener("submit", async function (event){

            // prevents default browser form reload to handle validation
            event.preventDefault();

            // assigns variables to input values
            const firstName = document.getElementById("first-name").value.trim();
            const lastName = document.getElementById("last-name").value.trim();
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value.trim();
            const passRepeat =  document.getElementById("psw-repeat").value.trim();
            
            const errorMessage = document.getElementById("error-message");
            
            errorMessage.hidden = true;
            let errors = [];
            
            // Client-side validation
            // checks if first name field is empty
            if (!firstName) {errors.push("- First name is required.");}

            // checks if last name field is empty
            if (!lastName) {errors.push("- Last name is required.");}
            
            // checks if email field is empty
            if (!email){errors.push("- Email is required.");}
            
            else {
                if (!emailRegex.test(email)){
                errors.push("- Please enter a valid email address (ex: jsmith123@email.com).");
                }
            }
            
            // checks if password field is empty
            if (!password) {errors.push("- Password is required.");}

            else {
                if (!passRegex.test(password)){
                errors.push("- Password must contain at least 8 characters, one lowercase letter, one uppercase letter, one number and one special character.");
                }
            }

            // checks if repeat password field is empty
            if (!passRepeat) {
                errors.push("- Please confirm your password.");
            }
            else {
                if(passRepeat !== password){
                    errors.push("- Passwords must match.")
                }
            }
            
            if (errors.length > 0){
                displayMessages(errorMessage, errors); // displays all errors
                return; // stops execution if invalid data
            }

            // FLASK
            try {
                const res = await fetch("/api/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "same-origin",
                    body: JSON.stringify({ firstName, lastName, email, password, passRepeat })
                });
                const data = await res.json();

                if (!res.ok) {
                    displayMessages(errorMessage, data.errors || ["- Registration failed."]);
                    return;
                }

                displayMessages(errorMessage, ["Account created! Redirecting..."], true);
                setTimeout(() => {
                    window.location.href = "index.html";
                }, 600);
            } catch (err) {
                displayMessages(errorMessage, ["- Could not connect to server. Make sure Flask is running."]);
            }
        });
    }

    // PROFILE AND PASSWORD UPDATE FORM VALIDATION
    const formProfile = document.getElementById("profile-form");
    const formPassword = document.getElementById("password-form");


    if (formProfile || formPassword){
        const firstNameInput = document.getElementById("first-name");
        const lastNameInput = document.getElementById("last-name");
        const emailInput = document.getElementById("email");

        // Fetch current user info from Flask session on page load
        try {
            const res = await fetch("/api/account", { credentials: "same-origin" });
            if (!res.ok) {
                window.location.href = "login.html";
                return;
            }
            const currentUser = await res.json();
            firstNameInput.value = currentUser.firstName;
            lastNameInput.value = currentUser.lastName;
            emailInput.value = currentUser.email;
        } catch (err) {
            window.location.href = "login.html";
            return;
        }

        // Handles Profile Update
        if (formProfile){
            formProfile.addEventListener("submit", async function (event) {
                event.preventDefault();
                const profileMsg = document.getElementById("profile-error-message");
                profileMsg.hidden = true;
                
                let errors = []
                
                const firstName = firstNameInput.value.trim();
                const lastName = lastNameInput.value.trim();
                const email = emailInput.value.trim().toLowerCase();
                
                if (!firstName) errors.push("- First name is required.");
                if (!lastName) errors.push("- Last name is required.");
                if (!email) {
                    errors.push("- Email is required.");
                } else if (!emailRegex.test(email)) {
                    errors.push("- Please enter a valid email address (ex: jsmith123@email.com).");
                }
                
                if (errors.length > 0) {
                    displayMessages(profileMsg, errors);
                    return;
                }
                
                // fetch("/api/account/profile", ...)
                try {
                    const res = await fetch("/api/account/profile", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        credentials: "same-origin",
                        body: JSON.stringify({ firstName, lastName, email })
                    });
                    const data = await res.json();

                    if (!res.ok) {
                        displayMessages(profileMsg, data.errors || ["- Could not update profile."]);
                        return;
                    }

                    displayMessages(profileMsg, [data.message || "Profile updated successfully!"], true);
                } catch (err) {
                    displayMessages(profileMsg, ["- Server error while updating profile."]);
                }   
            });
        }

        // Handle Password Update
        if (formPassword){
            formPassword.addEventListener("submit", async function (event) {
                event.preventDefault();
                const passMsg = document.getElementById("password-error-message");
                passMsg.hidden = true;
                
                let errors = [];
                
                const currentPassword = document.getElementById("current-password").value.trim();
                const newPassword = document.getElementById("new-password").value.trim();
                const passRepeat = document.getElementById("confirm-password").value.trim();
                
                if (!currentPassword) errors.push("- Current password is required.");
                if (!newPassword) {
                    errors.push("- New password is required.");
                } else if (!passRegex.test(newPassword)) {
                    errors.push("- New password must contain at least 8 characters, one lowercase letter, one uppercase letter, one number and one special character.");
                }
                
                if (!passRepeat) {
                    errors.push("- Please confirm your new password.");
                } else if (newPassword !== passRepeat) {
                    errors.push("- New passwords must match.");
                }
                
                if (errors.length > 0) {
                    displayMessages(passMsg, errors);
                    return;
                }
                
                //fetch("/api/account/password", ...) once Flask backend is ready
                try {
                    const res = await fetch("/api/account/password", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        credentials: "same-origin",
                        body: JSON.stringify({ currentPassword, newPassword, passRepeat })
                    });
                    const data = await res.json();

                    if (!res.ok) {
                        displayMessages(passMsg, data.errors || ["- Could not update password."]);
                        return;
                    }

                    formPassword.reset();
                    displayMessages(passMsg, [data.message || "Password updated successfully!"], true);
                } catch (err) {
                    displayMessages(passMsg, ["- Server error while updating password."]);
                } 
            });
        }
    }

    // Delete Account Handler
    const deleteAccountBtn = document.getElementById("delete-account-btn");
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener("click", async () => {
            const confirmed = window.confirm(
                "Are you sure you want to permanently delete your account? This cannot be undone."
            );
            
            if (!confirmed) return;
            
            try {
                const res = await fetch("/api/account", {
                    method: "DELETE",
                    credentials: "same-origin" });
                    
                    if (res.ok) {
                        window.location.href = "index.html";
                    } else {
                        const data = await res.json();
                        alert(data.error || "Could not delete account.");
                    }
                } catch (err) {
                    alert("Server error while deleting account.");
                }
            });
        }

    // LOGOUT HANDLER
    const logoutLink = document.getElementById("logout-link");
    if (logoutLink) {
        logoutLink.addEventListener("click", async function (event) {
            event.preventDefault();
            
            // TODO FOR FLASK
            try {
                await fetch("/api/logout", {
                    method: "POST",
                    credentials: "same-origin"
                });
            } finally {
                window.location.href = "login.html";
            }
        });
    }
});