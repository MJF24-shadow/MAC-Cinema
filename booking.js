// dynamically generates showtimes, theater map and booking form for selected movie, and saves booking to the signed-in user's account via Flask backend
document.addEventListener("DOMContentLoaded", async () => {
    // reads movie parameter from url (ex: movie=clayface)
    const parameters = new URLSearchParams(window.location.search);
    const movieId = parameters.get("movie");

    // DOM element references
    const movieTitle = document.getElementById("booking-movie-title");
    const movieMeta = document.getElementById("booking-movie-meta");
    const movieDesc = document.getElementById("booking-movie-description");
    const moviePoster = document.getElementById("booking-movie-poster");
    
    const showtimeBanner = document.getElementById("selected-showtime-banner");
    const showtimeBtns = document.getElementById("showtime-btns");

    const seatSelection = document.getElementById("seat-selection"); 
    const seatMap = document.getElementById("seat-map");
    const seatSelectedList = document.getElementById("selected-seats-list");

    const totalPrice = document.getElementById("total-price");

    const bookingForm = document.getElementById("booking-form");
    const formMovieId = document.getElementById("form-movie-id");
    const formShowtime = document.getElementById("form-showtime");
    const guestPrompt = document.getElementById("guest-booking-prompt");
    const customerEmailInput = document.getElementById("customer-email");

    const errorMessage = document.getElementById("error-message");

    // Guard in case script runs on a different page
    if (!movieTitle || !showtimeBtns) return;


    // finds movie in array (movie-data.js)
    const movie = typeof moviesNowShowing !== "undefined"

    // returns movie id if found in array, or else returns null
    ? moviesNowShowing.find((m) => m.id === movieId) : null;

    // handles missing or invalid movie id in url
    if (!movie){
        movieTitle.textContent="Movie Not Found";
        movieMeta.innerHTML='Return to <a href="index.html">Main Menu</a> to select a movie.';
        return
    }

    let isLoggedIn = false;
    

     // Pre-fill and lock email if user is signed in without blocking guests from viewing showtimes/seat map
    try {
        const accountRes = await fetch("/api/account", { credentials: "same-origin" });
        if (accountRes.ok) {
            const user = await accountRes.json();
            isLoggedIn = true;
            if (customerEmailInput) {
                customerEmailInput.value = user.email;
                customerEmailInput.readOnly = true;
                customerEmailInput.title = "Signed-in account email cannot be changed";
            }
        }
    } catch (err) {
        isLoggedIn = false;
    }

    if (bookingForm) bookingForm.hidden = !isLoggedIn;
    if (guestPrompt) guestPrompt.hidden = isLoggedIn;



    // Helper to display error or success banners
    function showMessage(messages, isSuccess = false) {
        if (!errorMessage) return;
        errorMessage.innerHTML = Array.isArray(messages) ? messages.join("<br>") : messages;
        errorMessage.classList.toggle("success-banner", isSuccess);
        errorMessage.hidden = false;
    }

    // variables for current booking session
    let selectedShowtime = "";
    let selectedSeats = [];

    // displays movie header details
    movieTitle.textContent = movie.title;
    movieMeta.textContent = `${movie.genre} • ${movie.duration} • $${movie.price.toFixed(2)} per ticket`;
    movieDesc.textContent = movie.description;
    moviePoster.src = movie.image;
    moviePoster.alt = `${movie.title} Poster`;
    moviePoster.hidden = false; // prevents broken image display while page is loading


    // Fetches occupied seats from Flask and renders the 160-seat J.A. DeSève map
    async function loadAndRenderSeats(selectedMovie, showtime) {
        let occupied = [];
        try {
            const url = `/api/seats?movie=${encodeURIComponent(selectedMovie.id)}&showtime=${encodeURIComponent(showtime)}`;
            const res = await fetch(url, { credentials: "same-origin" });
            if (res.ok) {
                const data = await res.json();
                occupied = Array.isArray(data.occupied) ? data.occupied : [];
            }
        } catch (err) {
            showMessage(["- Could not load live seat availability. Make sure Flask is running."]);
        }
        renderSeatMap(selectedMovie, showtime, occupied);
    }


    // renders showtime buttons
    movie.showtimes.forEach((time) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "showtime-btn"
        btn.textContent = time;


        btn.addEventListener("click", async () => {
            // highlights only selected showtime button
            document.querySelectorAll(".showtime-btn").forEach((b) => b.classList.remove("active"));

            // highlights current active showtime
            btn.classList.add("active");


            // updates state and resets previous seat selections
            selectedShowtime = time;
            selectedSeats = [];
            updateSummary();

            errorMessage.innerHTML="";
            errorMessage.hidden = true;
            errorMessage.classList.remove("success-banner");

            // updates hidden form inputs and banner
            formMovieId.value = movie.id;
            formShowtime.value = selectedShowtime;
            showtimeBanner.textContent = `Showtime: ${selectedShowtime} - $${movie.price.toFixed(2)} / ticket`;

            // generates seat grid for this showtime and reveal section
            await loadAndRenderSeats(movie, selectedShowtime);
            seatSelection.hidden = false;
            seatSelection.scrollIntoView({ behavior: "smooth"});

        });

        showtimeBtns.appendChild(btn);
    });

    // generates interactive map
    function renderSeatMap(selectedMovie, showtime, occupied = []){
        seatMap.innerHTML = "";
        const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"]; // 10 rows
        const cols = 16; // 16 columns
        

        //generates seats while looping through rows
        rows.forEach((row) => {
            for (let col=1; col <= cols; col++) {
                const seatId = `${row}${col}`;
                const seatBtn = document.createElement("button");
                seatBtn.type = "button";
                seatBtn.className = "seat";
                seatBtn.textContent = seatId;
                seatBtn.dataset.seat = seatId;

                if (occupied.includes(seatId)){
                    seatBtn.classList.add("occupied");
                    seatBtn.disabled = true; // disables button if seat is already occupied
                    seatBtn.setAttribute("aria-label", `Seat ${seatId} (Occupied)`);

                } else {
                    seatBtn.setAttribute("aria-label", `Seat ${seatId} (Available)`);
                    seatBtn.setAttribute("aria-pressed", "false");
                    seatBtn.addEventListener("click", () => toggleSeat(seatBtn, seatId));
                }

                seatMap.appendChild(seatBtn);
            }
        });
    }

    // toggles seat selection and live running total in booking form
    function toggleSeat(seatBtn, seatId){

        //checks if seat is already selected through index search
        const index = selectedSeats.indexOf(seatId);

        if (index > -1){ // unselect seat
            selectedSeats.splice(index, 1);
            seatBtn.classList.remove("selected");
            seatBtn.setAttribute("aria-pressed", "false");
        } else {
            selectedSeats.push(seatId); // select seat, add to array
            seatBtn.classList.add("selected");
            seatBtn.setAttribute("aria-pressed", "true");
        }
        updateSummary();
    }

    // updates summary (seats, live running total)
    function updateSummary(){
        if (selectedSeats.length === 0){
            seatSelectedList.textContent = "None";
            totalPrice.textContent = "0.00";
        } else {
            const sortedSeats = [...selectedSeats].sort();
            seatSelectedList.textContent = sortedSeats.join(", ");
            const total = selectedSeats.length*movie.price;
            totalPrice.textContent = total.toFixed(2);
        }
    }

    // clent side booking form validation
    if (bookingForm){
        bookingForm.addEventListener("submit", async (event) => {
            // prevents default browser form reload to handle validation
            event.preventDefault();

            // assigns variables to input values
            const customerEmail = document.getElementById("customer-email").value.trim();
            
            // clear previous errors
            errorMessage.innerHTML= "";
            errorMessage.hidden = true;
            errorMessage.classList.remove("success-banner");
            let errors = [];

            // checks if showtime is chosen
            if (!selectedShowtime) {
                errors.push("- Select a showtime.");
            }

            // checks if seats are chosen
            if (selectedSeats.length === 0) {
                errors.push("- Select at least one seat.");
            }

            // checks if email field is empty
            if (!customerEmail){
            errors.push("- Email is required.");
            }
            
            else {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(customerEmail)){
                errors.push("- Please enter a valid email address (ex: jsmith123@email.com).");
                }
            }

            if (errors.length > 0){
                showMessage(errors) // displays all errors
                return; // stops execution if invalid data
            }

            try {
              const res = await fetch("/api/bookings", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  credentials: "same-origin",
                  body: JSON.stringify({
                      movieId: movie.id,
                      showtime: selectedShowtime,
                      seats: selectedSeats,
                      customerEmail
                  })
              });

              const data = await res.json();

              if (!res.ok) {
                  showMessage([`- ${data.error || "Could not complete booking."}`]);
                  await loadAndRenderSeats(movie, selectedShowtime);
                  selectedSeats = [];
                  updateSummary();
                  return;
              }

              const booked = data.booking;
              showMessage(
                  [
                      `Booking confirmed! (Ref: ${booked.id})`,
                      `Movie: ${booked.movieTitle}`,
                      `Showtime: ${booked.showtime}`,
                      `Seats: ${booked.seats.join(", ")}`,
                      `Total: $${booked.totalPrice.toFixed(2)} (pay in person)`,
                      `Return to <a href="index.html" class="home-link">Main Menu</a>`

                  ],
                  true
              );

              selectedSeats = [];
              updateSummary();
              await loadAndRenderSeats(movie, selectedShowtime);
          } catch (err) {
              showMessage(["- Could not connect to server. Make sure Flask is running."]);
          }
        });
    }
})