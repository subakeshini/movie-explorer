const API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your OMDb API key
let currentPage = 1;
let currentSearch = '';

const searchInput = document.getElementById('searchInput');
const moviesContainer = document.getElementById('moviesContainer');
const movieDetails = document.getElementById('movieDetails');
const errorDiv = document.getElementById('error');
const favoritesContainer = document.getElementById('favoritesContainer');

// =======================
// Fetch movie list (Async/Await)
// =======================
async function searchMovies(reset = true) {
  const query = searchInput.value.trim();
  if (!query) return;

  if (reset) {
    currentPage = 1;
    moviesContainer.innerHTML = '';
    movieDetails.innerHTML = '';
    errorDiv.textContent = '';
  }

  currentSearch = query;

  try {
    const res = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&s=${query}&page=${currentPage}`);
    const data = await res.json();

    if (data.Response === "False") {
      throw new Error(data.Error || "No results");
    }

    renderMovies(data.Search);
    currentPage++;

  } catch (err) {
    errorDiv.textContent = err.message;
  }
}

// =======================
// Render Movies List
// =======================
function renderMovies(movies) {
  for (const movie of movies) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.onclick = () => showMovieDetails(movie.imdbID);
    card.innerHTML = `
      <img src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/150'}" alt="${movie.Title}">
      <h4>${movie.Title}</h4>
      <p>Year: ${movie.Year}</p>
      <button class="favorite-btn" onclick="toggleFavorite(event, '${movie.imdbID}')">★</button>
    `;
    moviesContainer.appendChild(card);
  }
}

// =======================
// Fetch Movie Details (Promise)
// =======================
function fetchMovieDetails(id) {
  return new Promise((resolve, reject) => {
    fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${id}&plot=full`)
      .then(res => res.json())
      .then(data => {
        if (data.Response === "False") {
          reject(data.Error);
        } else {
          resolve(data);
        }
      })
      .catch(err => reject("Failed to fetch movie details"));
  });
}

// =======================
// Show Movie Details
// =======================
async function showMovieDetails(id) {
  movieDetails.innerHTML = "Loading...";

  try {
    const data = await fetchMovieDetails(id);
    movieDetails.innerHTML = `
      <h3>${data.Title} (${data.Year})</h3>
      <p><strong>Rating:</strong> ${data.imdbRating}</p>
      <p><strong>Plot:</strong> ${data.Plot}</p>
    `;
  } catch (error) {
    movieDetails.innerHTML = `<p style="color:red">${error}</p>`;
  }
}

// =======================
// Pagination – Load More
// =======================
function loadMore() {
  searchMovies(false);
}

// =======================
// Favorites Feature (Bonus)
// =======================
function toggleFavorite(event, id) {
  event.stopPropagation(); // prevent triggering detail view
  let favorites = getFavorites();

  if (favorites.includes(id)) {
    favorites = favorites.filter(fid => fid !== id);
  } else {
    favorites.push(id);
  }

  localStorage.setItem('favorites', JSON.stringify(favorites));
  renderFavorites();
}

function getFavorites() {
  return JSON.parse(localStorage.getItem('favorites')) || [];
}

async function renderFavorites() {
  favoritesContainer.innerHTML = '';
  const ids = getFavorites();

  for (const id of ids) {
    try {
      const data = await fetchMovieDetails(id);
      const favCard = document.createElement('div');
      favCard.className = 'movie-card';
      favCard.onclick = () => showMovieDetails(id);
      favCard.innerHTML = `
        <img src="${data.Poster !== 'N/A' ? data.Poster : 'https://via.placeholder.com/150'}" alt="${data.Title}">
        <h4>${data.Title}</h4>
        <p>Year: ${data.Year}</p>
        <button class="favorite-btn" onclick="toggleFavorite(event, '${data.imdbID}')">★</button>
      `;
      favoritesContainer.appendChild(favCard);
    } catch {
      continue;
    }
  }
}

// =======================
// On Load: Render favorites
// =======================
window.onload = () => {
  renderFavorites();
};
