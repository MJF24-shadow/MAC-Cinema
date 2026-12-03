import json
import os
import re
import time
from flask import Flask, jsonify, request, send_from_directory, session
from werkzeug.security import check_password_hash, generate_password_hash

# Serve HTML, CSS, JS, and images directly from the project root folder
app = Flask(__name__, static_folder=".", static_url_path="")
app.secret_key = os.environ.get("SECRET_KEY", "dev-fallback-secret-key")

DATA_DIR = "data"
USERS_FILE = os.path.join(DATA_DIR, "users.json")
BOOKINGS_FILE = os.path.join(DATA_DIR, "bookings.json")

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
PASS_REGEX = re.compile(r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d\s])\S{8,}$")

# Server-side movie catalog for authoritative price & ID checks
MOVIES = {
    "clayface": {"title": "Clayface", "price": 14.00},
    "ebenezer": {"title": "Ebenezer", "price": 14.00},
    "hunger-games": {"title": "The Hunger Games: Sunrise on the Reaping", "price": 14.00},
    "focker-in-law": {"title": "Focker in-Law", "price": 14.00},
    "cat-in-hat": {"title": "The Cat in the Hat", "price": 12.50},
    "godzilla": {"title": "Godzilla Minus Zero", "price": 14.00},
}


# ---------------------------------------------------------
# JSON Persistence Helpers
# ---------------------------------------------------------
def init_storage():
    os.makedirs(DATA_DIR, exist_ok=True)
    for filepath in (USERS_FILE, BOOKINGS_FILE):
        if not os.path.exists(filepath):
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump([], f)


def read_json(filepath):
    if not os.path.exists(filepath) or os.path.getsize(filepath) == 0:
        return [] 
    with open(filepath, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return [] 


def write_json(filepath, data):
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


def get_current_user():
    user_id = session.get("user_id")
    if not user_id:
        return None
    users = read_json(USERS_FILE)
    return next((u for u in users if u["id"] == user_id), None)


# ---------------------------------------------------------
# Static Front-End Pages
# ---------------------------------------------------------
@app.get("/")
def home():
    return send_from_directory(".", "index.html")


# ---------------------------------------------------------
# Authentication Routes (Register, Login, Logout, Session)
# ---------------------------------------------------------
@app.post("/api/register")
def register():
    data = request.get_json(silent=True) or {}
    first_name = data.get("firstName", "").strip()
    last_name = data.get("lastName", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "").strip()
    pass_repeat = data.get("passRepeat", "").strip()

    errors = []
    if not first_name:
        errors.append("- First name is required.")
    if not last_name:
        errors.append("- Last name is required.")
    if not email or not EMAIL_REGEX.match(email):
        errors.append("- Please enter a valid email address.")
    if not PASS_REGEX.match(password):
        errors.append("- Password must be 8+ chars with uppercase, lowercase, number, and special char.")
    if password != pass_repeat:
        errors.append("- Passwords must match.")

    users = read_json(USERS_FILE)
    if any(u["email"] == email for u in users):
        errors.append("- An account with this email already exists.")

    if errors:
        return jsonify({"errors": errors}), 400

    new_user = {
        "id": f"usr_{int(time.time() * 1000)}",
        "firstName": first_name,
        "lastName": last_name,
        "email": email,
        "passwordHash": generate_password_hash(password, method="pbkdf2:sha256"), # hashes password for security
        "favorites": [],
    }
    users.append(new_user)
    write_json(USERS_FILE, users)

    session["user_id"] = new_user["id"]
    return jsonify({"message": "Account created!", "redirect": "favorites.html"}), 201


@app.post("/api/login")
def login():
    data = request.get_json(silent=True) or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "").strip()

    users = read_json(USERS_FILE)
    user = next((u for u in users if u["email"] == email), None)

    if not user or not check_password_hash(user["passwordHash"], password):
        return jsonify({"errors": ["- Invalid email or password."]}), 401

    session["user_id"] = user["id"]
    return jsonify({"message": "Signed in!", "redirect": "favorites.html"}), 200


@app.post("/api/logout")
def logout():
    session.clear()
    return jsonify({"message": "Signed out."}), 200


# ---------------------------------------------------------
# Account Settings CRUD (Read, Update Profile, Update Password, Delete Account)
# ---------------------------------------------------------
@app.get("/api/account")
def get_account():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    return jsonify({
        "id": user["id"],
        "firstName": user["firstName"],
        "lastName": user["lastName"],
        "email": user["email"],
        "favorites": user.get("favorites", []),
    }), 200


@app.put("/api/account/profile")
def update_profile():
    user = get_current_user()
    if not user:
        return jsonify({"errors": ["- You must be signed in."]}), 401

    data = request.get_json(silent=True) or {}
    first_name = data.get("firstName", "").strip()
    last_name = data.get("lastName", "").strip()
    email = data.get("email", "").strip().lower()

    errors = []
    if not first_name:
        errors.append("- First name is required.")
    if not last_name:
        errors.append("- Last name is required.")
    if not email or not EMAIL_REGEX.match(email):
        errors.append("- Please enter a valid email address.")

    users = read_json(USERS_FILE)
    if any(u["email"] == email and u["id"] != user["id"] for u in users):
        errors.append("- That email is already in use by another account.")

    if errors:
        return jsonify({"errors": errors}), 400

    for u in users:
        if u["id"] == user["id"]:
            u["firstName"] = first_name
            u["lastName"] = last_name
            u["email"] = email
            break

    write_json(USERS_FILE, users)
    return jsonify({"message": "Profile updated successfully!"}), 200


@app.put("/api/account/password")
def update_password():
    user = get_current_user()
    if not user:
        return jsonify({"errors": ["- You must be signed in."]}), 401

    data = request.get_json(silent=True) or {}
    current_pass = data.get("currentPassword", "").strip()
    new_pass = data.get("newPassword", "").strip()
    pass_repeat = data.get("passRepeat", "").strip()

    errors = []
    if not current_pass or not check_password_hash(user["passwordHash"], current_pass):
        errors.append("- Current password is incorrect.")
    if not PASS_REGEX.match(new_pass):
        errors.append("- New password must be 8+ chars with uppercase, lowercase, number, and special char.")
    if new_pass != pass_repeat:
        errors.append("- New passwords must match.")

    if errors:
        return jsonify({"errors": errors}), 400

    users = read_json(USERS_FILE)
    for u in users:
        if u["id"] == user["id"]:
            u["passwordHash"] = generate_password_hash(new_pass, method="pbkdf2:sha256") # hashes password for security
            break

    write_json(USERS_FILE, users)
    return jsonify({"message": "Password updated successfully!"}), 200


@app.delete("/api/account")
def delete_account():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Not authenticated."}), 401

    users = read_json(USERS_FILE)
    updated_users = [u for u in users if u["id"] != user_id]

    if len(updated_users) == len(users):
        return jsonify({"error": "User not found."}), 404

    write_json(USERS_FILE, updated_users)
    session.clear()
    return jsonify({"message": "Account deleted successfully."}), 200

# ---------------------------------------------------------
# User-Scoped Favorites API
# ---------------------------------------------------------
@app.get("/api/favorites")
def get_favorites():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    return jsonify({"favorites": user.get("favorites", [])}), 200


@app.put("/api/favorites")
def save_favorites():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.get_json(silent=True) or {}
    favorites = data.get("favorites", [])
    if not isinstance(favorites, list):
        return jsonify({"error": "Invalid favorites format."}), 400

    users = read_json(USERS_FILE)
    for u in users:
        if u["id"] == user["id"]:
            u["favorites"] = favorites
            break

    write_json(USERS_FILE, users)
    return jsonify({"favorites": favorites}), 200


# ---------------------------------------------------------
# Seat Availability & Double-Booking Prevention API
# ---------------------------------------------------------
@app.get("/api/seats")
def get_occupied_seats():
    movie_id = request.args.get("movie", "").strip()
    showtime = request.args.get("showtime", "").strip()

    bookings = read_json(BOOKINGS_FILE)
    occupied = [
        seat
        for b in bookings
        if b["movieId"] == movie_id and b["showtime"] == showtime
        for seat in b["seats"]
    ]
    return jsonify({"occupied": occupied}), 200


VALID_SEATS = {f"{r}{c}" for r in "ABCDEFGHIJ" for c in range(1, 17)}

@app.post("/api/bookings")
def create_booking():
    data = request.get_json(silent=True) or {}
    movie_id = data.get("movieId", "").strip()
    showtime = data.get("showtime", "").strip()
    seats = data.get("seats", [])
    customer_email = data.get("customerEmail", "").strip().lower()

    if movie_id not in MOVIES or not showtime or not isinstance(seats, list) or len(seats) == 0:
        return jsonify({"error": "Please select a valid movie, showtime, and at least one seat."}), 400
    if any(s not in VALID_SEATS for s in seats):
        return jsonify({"error": "Invalid seat selection."}), 400
    if not EMAIL_REGEX.match(customer_email):
        return jsonify({"error": "Please enter a valid email address."}), 400

    # Enforce account email match when signed in (and block guests from using registered emails)
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "You must be signed in to book tickets."}), 401

    users = read_json(USERS_FILE)
    current_user = next((u for u in users if u["id"] == user_id), None)
    if not current_user:
        return jsonify({"error": "Account not found. Please sign in again."}), 401
    if customer_email != current_user["email"].lower():
        return jsonify({"error": "Signed-in users must book using their account email."}), 403


    bookings = read_json(BOOKINGS_FILE)

    # Check for double-booking conflicts
    taken_seats = {
        seat
        for b in bookings
        if b["movieId"] == movie_id and b["showtime"] == showtime
        for seat in b["seats"]
    }
    conflicts = [s for s in seats if s in taken_seats]
    if conflicts:
        return jsonify({
            "error": f"Seat(s) {', '.join(conflicts)} were just booked by someone else. Please pick different seats."
        }), 409

    # Calculate true price on the server
    unique_seats = sorted(set(seats))  # Prevents duplicate seat entries
    movie_info = MOVIES[movie_id]
    new_booking = {
        "id": f"bk_{int(time.time() * 1000)}",
        "userId": session.get("user_id"),  # Links booking to signed-in user if logged in
        "movieId": movie_id,
        "movieTitle": movie_info["title"],
        "showtime": showtime,
        "seats": unique_seats,
        "customerEmail": customer_email,
        "totalPrice": round(len(unique_seats) * movie_info["price"], 2),
    }

    bookings.append(new_booking)
    write_json(BOOKINGS_FILE, bookings)

    return jsonify({"message": "Booking confirmed!", "booking": new_booking}), 201


if __name__ == "__main__":
    init_storage()
    app.run(debug=False, port=5000)