document.addEventListener("DOMContentLoaded", () => {
    
  const genreFiltersEl = document.getElementById("genre-filters");
  const browseGrid = document.getElementById("browse-movies-grid");
  const savedGrid = document.getElementById("saved-favorites-grid");
  const recGrid = document.getElementById("recommendations-grid");
  const favCountEl = document.getElementById("fav-count");
  const recReasonEl = document.getElementById("rec-reason");
  const userGreetingEl = document.getElementById("favorites-user-greeting");

  if (!browseGrid || typeof moviesNowShowing === "undefined") return;

  // 1. AUTHENTICATION CHECK: Load signed-in user from localStorage
  let users = JSON.parse(localStorage.getItem("users")) || [];
  const currentEmail = localStorage.getItem("currentUserEmail");
  const userIndex = users.findIndex((u) => u.email === currentEmail);

  // Redirect to login if no user is signed in
  if (userIndex === -1) {
    window.location.href = "login.html";
    return;
  }

  // Ensure the user object has a favorites array initialized
  if (!Array.isArray(users[userIndex].favorites)) {
    users[userIndex].favorites = [];
    localStorage.setItem("users", JSON.stringify(users));
  }

  if (userGreetingEl) {
    userGreetingEl.textContent = `Showing favorites and recommendations for ${users[userIndex].firstName} ${users[userIndex].lastName}`;
  }

  // Combine Now Showing and Coming Soon movies into one catalog
  const nowShowingTagged = moviesNowShowing.map((m) => ({ ...m, category: "now" }));
  const comingSoonTagged =
    typeof moviesSoon !== "undefined"
      ? moviesSoon.map((m) => ({ ...m, category: "soon" }))
      : [];
  const allMovies = [...nowShowingTagged, ...comingSoonTagged];

  function getGenres(movie) {
    return movie.genre.split("/").map((g) => g.trim());
  }

  let activeGenre = "All";
  let favoriteIds = users[userIndex].favorites;

  // 2. SAVE FAVORITES TO THE SIGNED-IN USER'S ACCOUNT
  // (TODO: Replace with fetch("/api/favorites", { method: "PUT", ... }) when Flask backend is connected)
  function saveUserFavorites() {
    users[userIndex].favorites = favoriteIds;
    localStorage.setItem("users", JSON.stringify(users));
  }

  function toggleFavorite(movieId) {
    if (favoriteIds.includes(movieId)) {
      favoriteIds = favoriteIds.filter((id) => id !== movieId);
    } else {
      favoriteIds.push(movieId);
    }
    saveUserFavorites();
    renderAll();
  }

  // 3. Build Genre Filter Buttons
  function renderGenreButtons() {
    const genreSet = new Set(["All"]);
    allMovies.forEach((movie) => {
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
  function createMovieCard(movie) {
    const isFav = favoriteIds.includes(movie.id);
    const card = document.createElement("article");
    card.className = "fav-movie-card";

    const actionLink =
      movie.category === "now"
        ? `<a href="booking.html?movie=${movie.id}" class="card-action-link">Book Tickets</a>`
        : `<a href="${movie.trailer}" target="_blank" rel="noopener noreferrer" class="card-action-link">Watch Trailer</a>`;

    card.innerHTML = `
      <img src="${movie.image}" alt="${movie.title} Poster" class="movie-poster">
      <div class="fav-card-body">
        <h3>${movie.title}</h3>
        <p class="fav-card-meta">${movie.genre} • ${movie.category === "now" ? movie.duration : "Releases " + movie.release}</p>
        <div class="fav-card-buttons">
          <button type="button" class="fav-toggle-btn ${isFav ? "favorited" : ""}" aria-pressed="${isFav}">
            ${isFav ? "★ Favorited" : "☆ Add to Favorites"}
          </button>
          ${actionLink}
        </div>
      </div>
    `;

    card.querySelector(".fav-toggle-btn").addEventListener("click", () => {
      toggleFavorite(movie.id);
    });

    return card;
  }

  // 4. Render Browse Grid
  function renderBrowseGrid() {
    browseGrid.innerHTML = "";
    const filtered =
      activeGenre === "All"
        ? allMovies
        : allMovies.filter((m) => getGenres(m).includes(activeGenre));

    filtered.forEach((movie) => {
      browseGrid.appendChild(createMovieCard(movie));
    });
  }

  // 5. Render Saved Favorites Grid
  function renderSavedFavorites() {
    savedGrid.innerHTML = "";
    const savedMovies = allMovies.filter((m) => favoriteIds.includes(m.id));
    favCountEl.textContent = savedMovies.length;

    if (savedMovies.length === 0) {
      savedGrid.innerHTML =
        '<p class="empty-msg">You haven\'t added any favorites yet. Click "Add to Favorites" on any movie above!</p>';
      return;
    }

    savedMovies.forEach((movie) => {
      savedGrid.appendChild(createMovieCard(movie));
    });
  }

  // 6. Render Genre-Based Recommendations
  function renderRecommendations() {
    recGrid.innerHTML = "";
    const savedMovies = allMovies.filter((m) => favoriteIds.includes(m.id));

    if (savedMovies.length === 0) {
      recReasonEl.textContent =
        "Favorite a movie above to unlock recommendations tailored to your taste!";
      return;
    }

    const genreScores = {};
    savedMovies.forEach((movie) => {
      getGenres(movie).forEach((g) => {
        genreScores[g] = (genreScores[g] || 0) + 1;
      });
    });

    const recommendations = allMovies
      .filter((movie) => !favoriteIds.includes(movie.id))
      .map((movie) => {
        const matchedGenres = getGenres(movie).filter((g) => genreScores[g]);
        const score = matchedGenres.reduce((sum, g) => sum + genreScores[g], 0);
        return { movie, matchedGenres, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    const topGenres = Object.keys(genreScores).sort(
      (a, b) => genreScores[b] - genreScores[a]
    );
    recReasonEl.textContent = `Because you like ${topGenres.join(", ")}:`;

    if (recommendations.length === 0) {
      recGrid.innerHTML =
        '<p class="empty-msg">You\'ve already favorited all movies matching your top genres!</p>';
      return;
    }

    recommendations.forEach(({ movie, matchedGenres }) => {
      const card = createMovieCard(movie);
      const badge = document.createElement("span");
      badge.className = "match-badge";
      badge.textContent = `Matches: ${matchedGenres.join(", ")}`;
      card.querySelector(".fav-card-body").prepend(badge);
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