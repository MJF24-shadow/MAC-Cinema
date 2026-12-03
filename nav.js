// dynamically changes navigation links based on user authentication status
document.addEventListener("DOMContentLoaded", async () => {
    const authLinks = document.querySelectorAll('[data-auth="true"]');
    const guestLinks = document.querySelectorAll('[data-guest="true"]');


    try {
        const res = await fetch("/api/account", { credentials: "same-origin" });

        if (res.ok) {
            // User is signed in: reveal Favorites & Profile, hide guest Account link
            authLinks.forEach((link) => (link.hidden = false));
            guestLinks.forEach((link) => (link.hidden = true));

        } else {
            // Guest user: keep Favorites & Profile hidden, shows Account (login)
            authLinks.forEach((link) => (link.hidden = true));
            guestLinks.forEach((link) => (link.hidden = false));
        }
    } catch (err) {
        // Fallback to guest view if server check fails
        authLinks.forEach((link) => (link.hidden = true));
        guestLinks.forEach((link) => (link.hidden = false));
    }
});