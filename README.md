# Project name: MAC-Cinema

Author: Mariejo Ashlee Ferrer (40339310)
Course: SOEN 287, section Q

**Description**
MAC Cinema is a booking website application that allows users to book seats for a movie at a scheduled showtime. Landing on the main page, movies currently being shown in theatres are showcased as well as those that are coming soon. Guests and signed-in users can view showtimes options to accommodate to their availability and pick which seats to take via an interactive theatre map (based on the J.A DeSève Cinema room). To cater to a moviegoer’s personal taste, they can add favorite movies to their profile and instantly get recommendations based on their preferred genres. To gain access to these features, users must sign into their account or create one. Any personal information they provide can be updated and modified at any time. They can also delete their account completely.

**Tech Stack**
- Front end: semantic HTML5; responsive CSS, JavaScript with dynamic client side
- Back end: Python and Flask 
- Authentication and authorization: Session-based authentication (Flask session), PBKDF2-SHA256 password hashing (werkzeug.security), server-side input validation, and per-user authorization checks
- Data: stored in persistent JSON files

**Features List**
- Public movie catalog with view access to showtimes and seat map
- User account registration and sign-in with CRUD options
- Favorites and peronalized recommendations based on preferred movie genres
- Showtime and seat selection with booking form

**Setup/Run Instructions**
- Clone the git repository (https://github.com/MJF24-shadow/MAC-Cinema.git)
- Create and activate a virtual environment: python3 -m venv .venv, then source .venv/bin/activate
- Install dependencies: pip install -r requirements.txt
- Set a secret key environment variable for Flask session: export SECRET_KEY="replace-with-a-random-secret-key"
- Start the server: python app.py
- Visit http://127.0.0.1:5000 in web browser

**Image credits**
- Movie posters: IMDb and The Movie Database (TMDB)
- App logo: Pngtree
