// dynamically generates movie cards in main menu
document.addEventListener("DOMContentLoaded", () => { // waits for html page to load before looking for ids
    // defines movie grid where movies currently in theaters are displayed
    const movieTheaterGrid = document.getElementById('movies-theatres-grid');
    

    // Renders all movie cards dynamically (Movies Now Showing)
    if (movieTheaterGrid && typeof moviesNowShowing !== "undefined"){ // safety guard, checks if container exists and data is loaded
      moviesNowShowing.forEach(movie => { // loops to generate card for each movie
        const card = document.createElement('article');
        card.className = 'movie-card';
        
        // displays html content
        card.innerHTML = `
        <h3>${movie.title}</h3>
        <img src="${movie.image}" alt="${movie.title} poster" class="movie-poster"> 
        <div class="movie-card-content">
        <p class="movie-meta">${movie.genre} • ${movie.duration}</p>
        <a href="booking.html?movie=${movie.id}" class="book-link-btn">View Showtimes</a>
        </div>`; // link to booking.html to view showtimes
        
      
        // makes card clickable
        card.addEventListener("click", (e) => {
          if (e.target.tagName !== "A") {
            window.location.href = `booking.html?movie=${movie.id}`;
          }

        });
        
        // adds card to movie grid
        movieTheaterGrid.appendChild(card);
      });
    }

    // applies same logic to Movies Coming Soon section

    // defines movie grid where movies coming soon are displayed
    const movieSoonGrid = document.getElementById('movies-soon-grid');

    // Renders all movie cards dynamically (Movies Coming Soon)
    if (movieSoonGrid && typeof moviesSoon !== "undefined"){
      moviesSoon.forEach(movie => {
        const card = document.createElement('article');
        card.className = 'movie-card';
        
        card.innerHTML = `
        <h3>${movie.title}</h3>
        <img src="${movie.image}" alt="${movie.title} poster" class="movie-poster"> 
        <div class="movie-card-content">
        <p class="movie-meta">${movie.genre} • ${movie.release}</p>
        <a href="${movie.trailer}" class="trailer-link-btn">View Trailer</a>
        </div>`;
        
        
        movieSoonGrid.appendChild(card);
      });
    }



})