document.addEventListener("DOMContentLoaded", async () => {
  
  // DOM elements references
  const genreFiltersEl = document.getElementById("genre-filters");
  const browseGrid = document.getElementById("browse-movies-grid");
  const savedGrid = document.getElementById("saved-favorites-grid");
  const recGrid = document.getElementById("recommendations-grid");
  const favCountEl = document.getElementById("fav-count");
  const recReasonEl = document.getElementById("rec-reason");
  const userGreetingEl = document.getElementById("favorites-user-greeting");
  const errorBannerEl = document.getElementById("favorites-error-message");

  if (!browseGrid || typeof moviesNowShowing === "undefined") return;

  // AUTHENTICATION CHECK: checks if user via Flask 
  let currentUser = null;
  try {
    const res = await fetch("/api/account", { credentials: "same-origin" });
    if (!res.ok) {
      window.location.href = "login.html";
      return;
    }
    currentUser = await res.json();
  } catch (err) {
    window.location.href = "login.html"; //returns to login page if not signed in
    return;
  }

  if (userGreetingEl) {
    userGreetingEl.textContent = `Showing favorites and recommendations for ${currentUser.firstName} ${currentUser.lastName}`;
  }

  // Combine Now Showing and Coming Soon movies into one catalog
  const nowShowingTagged = moviesNowShowing.map((m) => ({ ...m, category: "now" }));
  const prevShownTagged =
    typeof moviesPrevShown !== "undefined"
      ? moviesPrevShown.map((m) => ({ ...m, category: "prev" }))
      : [];
  const comingSoonTagged =
    typeof moviesSoon !== "undefined"
      ? moviesSoon.map((m) => ({ ...m, category: "soon" }))
      : [];

  // Pool 1: Users pick favorites from Now Showing + Previously Shown
  const selectableMovies = [...nowShowingTagged, ...prevShownTagged];

  // Pool 2: Users receive recommendations from Now Showing + Coming Soon
  const recommendableMovies = [...nowShowingTagged, ...comingSoonTagged];

  // gets genre of movie
  function getGenres(movie) {
    return movie.genre.split("/").map((g) => g.trim());
  }

  let activeGenre = "All";
  let favoriteIds = Array.isArray(currentUser.favorites) ? currentUser.favorites : [];

  // SAVE FAVORITES TO THE SIGNED-IN USER'S ACCOUNT/Flask Backend
  // fetch("/api/favorites", { method: "PUT", ... }) 
  async function saveUserFavorites() {
    if (errorBannerEl) errorBannerEl.hidden = true;

    try {
      const res = await fetch("/api/favorites", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ favorites: favoriteIds })
      });

      if (res.status === 401) {
        window.location.href = "login.html"; // returns to login page if client error
        return;
      }

      if (!res.ok) {
        const data = await res.json();
        if (errorBannerEl) {
          errorBannerEl.textContent = data.error || (data.errors ? data.errors.join(" ") : "Could not save favorites.");
          errorBannerEl.hidden = false;
        }
      }
    } catch (err) {
      if (errorBannerEl) {
        errorBannerEl.textContent = "Server error while saving favorites.";
        errorBannerEl.hidden = false;
      }
    } 
  }


  async function toggleFavorite(movieId) {
    if (favoriteIds.includes(movieId)) {
      favoriteIds = favoriteIds.filter((id) => id !== movieId);
    } else {
      favoriteIds.push(movieId);
    }
    // updates UI right away, then sync with Flask
    renderAll();
    await saveUserFavorites();
  }

  // generates genre Filter Buttons
  function renderGenreButtons() {
    const genreSet = new Set(["All"]);
    selectableMovies.forEach((movie) => {
      getGenres(movie).forEach((g) => genreSet.add(g));
    });

    genreFiltersEl.innerHTML = "";
    genreSet.forEach((genre) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "genre-btn";
      if (genre === activeGenre) btn.classList.add("active");
      btn.textContent = genre;

      btn.addEventListener("click", () => {
        activeGenre = genre;
        renderGenreButtons();
        renderBrowseGrid();
      });

      genreFiltersEl.appendChild(btn);
    });
  }

  // Helper to create a movie card
  function createMovieCard(movie, showFavoriteBtn = true) {
    const isFav = favoriteIds.includes(movie.id);
    const card = document.createElement("article");
    card.className = "fav-movie-card";

    const actionLink =
      movie.category === "now"
        ? `<a href="booking.html?movie=${movie.id}" class="card-action-link">Book Tickets</a>`
        : `<a href="${movie.trailer}" target="_blank" rel="noopener noreferrer" class="card-action-link">Watch Trailer</a>`;

    
    const favButtonHTML = showFavoriteBtn
      ? `<button type="button" class="fav-toggle-btn ${isFav ? "favorited" : ""}" aria-pressed="${isFav}">
           ${isFav ? "★ Favorited" : "☆ Add to Favorites"}
         </button>`
      : "";

    card.innerHTML = `
      <h3>${movie.title}</h3>
      <img src="${movie.image}" alt="${movie.title} Poster" class="movie-poster">
      <div class="fav-card-content">
        <p class="fav-card-meta">${movie.genre}</p>
        <div class="fav-card-buttons">
          ${favButtonHTML}
          ${actionLink}
        </div>
      </div>
    `;
    
    const favBtn = card.querySelector(".fav-toggle-btn");
    if (favBtn) {
      favBtn.addEventListener("click", () => {
        toggleFavorite(movie.id);
      });
    }
    return card;
  }

  // displays browse movie grids
  function renderBrowseGrid() {
    browseGrid.innerHTML = "";
    const filtered =
      activeGenre === "All"
        ? selectableMovies
        : selectableMovies.filter((m) => getGenres(m).includes(activeGenre));

    filtered.forEach((movie) => {
      browseGrid.appendChild(createMovieCard(movie, true));
    });
  }

  // displays saved favorites grid
  function renderSavedFavorites() {
    savedGrid.innerHTML = "";
    const savedMovies = selectableMovies.filter((m) => favoriteIds.includes(m.id));
    favCountEl.textContent = savedMovies.length;

    // displays message if no favorites are chosen yet
    if (savedMovies.length === 0) {
      savedGrid.innerHTML =
        '<p class="empty-msg">You haven\'t added any favorites yet. Click "Add to Favorites" to add a movie.</p>';
      return;
    }

    // adds card for each saved movie
    savedMovies.forEach((movie) => {
      savedGrid.appendChild(createMovieCard(movie, true));
    });
  }

  // displays Genre-Based Recommendations
  function renderRecommendations() {
    recGrid.innerHTML = "";
    const savedMovies = selectableMovies.filter((m) => favoriteIds.includes(m.id)); // filters for favorite movies

    if (savedMovies.length === 0) {
      recReasonEl.textContent =
        "Favorite a movie above to unlock recommendations tailored to your taste!";
      return;
    }

    // loops through favorite movies, counts how many times genre appears
    const genreScores = {};
    savedMovies.forEach((movie) => {
      getGenres(movie).forEach((g) => {
        genreScores[g] = (genreScores[g] || 0) + 1; // increments count when genre is seen
      });
    });

    const recommendations = recommendableMovies
      .filter((movie) => !favoriteIds.includes(movie.id)) //filters movies already favorited
      .map((movie) => {
        const matchedGenres = getGenres(movie).filter((g) => genreScores[g]);
        const score = matchedGenres.reduce((sum, g) => sum + genreScores[g], 0);
        return { movie, matchedGenres, score };
      })
      .filter((entry) => entry.score > 0) //removes movies with score 0
      .sort((a, b) => b.score - a.score);//sorts recommendations

    const topGenres = Object.keys(genreScores).sort(
      (a, b) => genreScores[b] - genreScores[a]
    );
    recReasonEl.textContent = `Because you like ${topGenres.join(", ")}:`;

    //displays message if all movies are favorited
    if (recommendations.length === 0) {
      recGrid.innerHTML =
        '<p class="empty-msg">You\'ve already favorited all movies matching your top genres!</p>';
      return;
    }

    recommendations.forEach(({ movie, matchedGenres }) => {
     
      const isSelectable = movie.category !== "soon";
      const card = createMovieCard(movie, isSelectable);

      const badge = document.createElement("span");
      badge.className = "match-badge";
      badge.textContent = `Matches: ${matchedGenres.join(", ")}`;
      card.querySelector(".fav-card-content").prepend(badge);
      recGrid.appendChild(card);
    });
  }

  function renderAll() {
    renderBrowseGrid();
    renderSavedFavorites();
    renderRecommendations();
  }

  renderGenreButtons();
  renderAll();
});