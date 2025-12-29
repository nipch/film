import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchKey, setSearchKey] = useState('');
  
  const [currentSlide, setCurrentSlide] = useState(0); 
  const [selectedMovie, setSelectedMovie] = useState(null);

  const API_KEY = '42fe638193493263422cf70d5de507cc'; 
  const BASE_URL = 'https://api.themoviedb.org/3';
  const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/original'; 

  const fetchMovies = async (keyword = '') => {
    setLoading(true);
    const type = keyword ? "search/movie" : "movie/popular";
    
    try {
      const pagesToFetch = keyword ? [1] : [1, 2, 3]; 
      
      const promises = pagesToFetch.map(page => 
        fetch(`${BASE_URL}/${type}?api_key=${API_KEY}&language=en-US&query=${keyword}&page=${page}`)
          .then(res => res.json())
      );

      const results = await Promise.all(promises);

      const allMovies = results.flatMap(data => data.results);
      
      setMovies(allMovies);
      setLoading(false);
    } catch (error) {
      console.error("Error:", error);
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMovies();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!searchKey && movies.length > 0) {
        setCurrentSlide((prev) => (prev === 4 ? 0 : prev + 1));
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [movies, searchKey]);

  const searchMovies = (e) => {
    e.preventDefault();
    fetchMovies(searchKey);
  }

  const handleMovieClick = (movie) => {
    setSelectedMovie(movie);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const closeMovie = () => {
    setSelectedMovie(null);
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo" onClick={() => window.location.reload()} style={{cursor: 'pointer'}}>
          CINEMA KING
        </div>
        <form onSubmit={searchMovies} className="search-box">
          <input 
            type="text" 
            className="search-input"
            placeholder="Cari film..." 
            onChange={(e) => setSearchKey(e.target.value)}
          />
          <button type="submit" className="search-btn">Cari</button>
        </form>
      </nav>

      {!loading && !searchKey && movies.length > 0 && (
        <div 
          className="hero fade-in" 
          key={currentSlide} 
          style={{ backgroundImage: `url(${IMAGE_BASE_URL}${movies[currentSlide].backdrop_path})` }}
        >
          <div className="hero-content">
            <span style={{ 
              backgroundColor: '#e50914', 
              padding: '5px 10px', 
              borderRadius: '4px', 
              fontWeight: 'bold', 
              fontSize: '12px',
              marginBottom: '10px',
              display: 'inline-block'
            }}>
              TRENDING #{currentSlide + 1}
            </span>

            <h1 className="hero-title">{movies[currentSlide].title}</h1>
            <p className="hero-desc">{movies[currentSlide].overview}</p>
            
            <button 
              className="search-btn" 
              style={{marginTop: '20px'}}
              onClick={() => handleMovieClick(movies[currentSlide])}
            >
              Lihat Detail
            </button>
          </div>

          <div className="slider-dots">
            {[0, 1, 2, 3, 4].map((index) => (
              <div 
                key={index}
                className={`dot ${currentSlide === index ? 'active' : ''}`}
                onClick={() => setCurrentSlide(index)}
              ></div>
            ))}
          </div>
        </div>
      )}

      <div className="movie-container">
        <h2 className="grid-title">
          {searchKey ? `Hasil Pencarian: "${searchKey}"` : "Sedang Populer (Top 60)"}
        </h2>
        
        {loading ? (
          <p style={{textAlign: 'center', padding: '50px'}}>Loading banyak film...</p>
        ) : (
          <div className="movie-grid">
            {movies.map((movie) => (
              <div 
                key={movie.id} 
                className="movie-card"
                onClick={() => handleMovieClick(movie)}
              >
                <img 
                  src={movie.poster_path ? `https://image.tmdb.org/t/p/w500/${movie.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Image'} 
                  alt={movie.title} 
                  className="movie-poster"
                />
                <div className="movie-info">
                  <h3 className="movie-title">{movie.title}</h3>
                  <div className="movie-meta">
                    <span>{movie.release_date ? movie.release_date.substring(0, 4) : '-'}</span>
                    <span className="rating">⭐ {movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedMovie && (
        <div className="modal-overlay" onClick={closeMovie}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeMovie}>&times;</button>
            <img 
              src={selectedMovie.backdrop_path ? `${IMAGE_BASE_URL}${selectedMovie.backdrop_path}` : 'https://via.placeholder.com/500x300'} 
              alt={selectedMovie.title}
              className="modal-img"
            />
            <div className="modal-info">
              <h2 style={{fontSize: '32px', marginBottom: '10px'}}>{selectedMovie.title}</h2>
              <p style={{color: '#aaa', fontSize: '14px', marginBottom: '20px'}}>
                Rilis: {selectedMovie.release_date} • Rating: ⭐ {selectedMovie.vote_average}
              </p>
              <p style={{lineHeight: '1.6', fontSize: '16px'}}>
                {selectedMovie.overview || "Tidak ada sinopsis."}
              </p>
              <button 
                style={{
                  marginTop: '20px', 
                  padding: '10px 20px', 
                  backgroundColor: '#e50914', 
                  color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer'
                }}
                onClick={closeMovie}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default App