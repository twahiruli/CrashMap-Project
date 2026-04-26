import { useNavigate } from "react-router-dom";
import "./Home.css";
import cityImage from '../Hero.jpg'

export default function Home() {
  const navigate = useNavigate();

  const handlePlaceholder = (mapName) => {
    alert(`${mapName} is coming soon.`);
  };

  return (
    <div className="home-container">

      {/* NAVBAR */}
      <nav className="navbar">
        <div>
          <span className="nav-item active">Home</span>
          <span className="nav-item" onClick={() => navigate("/map")}>Tourist Map</span>
          <span className="nav-item" onClick={() => handlePlaceholder("Accessibility Map")}>
            Accessibility Map
          </span>
          <span className="nav-item" onClick={() => handlePlaceholder("Council Map")}>
            Council Map
          </span>
          <span className="nav-item" onClick={() => handlePlaceholder("Student Map")}>
            Student Map
          </span>
        </div>
        <div>
          <span className="nav-item" onClick={() => navigate("/login")}>Login</span>
          <span className="nav-item" onClick={() => navigate("/register")}>Register</span>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero" style={{ position: 'relative', overflow: 'hidden' }}>
        <img
          src={cityImage}
          alt="city"
          className="hero-image"
          style={{ display: 'block', width: '100%' }}
        />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.45)',
          zIndex: 1
        }} />
        <div className="hero-content" style={{ position: 'absolute', inset: 0, zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 40px' }}>
          <h1>Explore Smarter. Navigate Better.</h1>
          <p>
            Access multiple city-focused maps to explore locations, improve accessibility,
            and support smarter urban navigation.
          </p>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              className="hero-button"
              onClick={() => navigate("/map")}
            >
              Open Tourist Map
            </button>
          </div>
          <p style={{ marginTop: "10px", fontSize: "0.8rem" }}>
            Powered by real-time backend data and map-based systems
          </p>
        </div>
      </section>

      {/* MAP MODULES */}
      <section className="features">
        <div className="feature-card">
          <div className="feature-icon">📍</div>
          <h3>Tourist Map</h3>
          <p>Explore tourist locations and plan routes using backend-driven data.</p>
          <button
            className="form-button"
            onClick={() => navigate("/map")}
            style={{ marginTop: "12px" }}
          >
            Open
          </button>
        </div>

        <div className="feature-card">
          <div className="feature-icon">♿</div>
          <h3>Accessibility Map</h3>
          <p>Discover accessible routes and inclusive navigation features.</p>
          <button
            className="form-button"
            onClick={() => handlePlaceholder("Accessibility Map")}
            style={{ marginTop: "12px", background: "#6b7280" }}
          >
            Coming Soon
          </button>
        </div>

        <div className="feature-card">
          <div className="feature-icon">🏛️</div>
          <h3>Council Map</h3>
          <p>View council-related services and community infrastructure.</p>
          <button
            className="form-button"
            onClick={() => navigate("/council-map")}
            style={{ marginTop: "12px" }}
          >
            Open
          </button>
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <div className="feature-icon">🎓</div>
          <h3>Student Map</h3>
          <p>Explore student-focused locations and services within the city.</p>
          <button
            className="form-button"
            onClick={() => handlePlaceholder("Student Map")}
            style={{ marginTop: "12px", background: "#6b7280" }}
          >
            Coming Soon
          </button>
        </div>
      </section>

      {/* AUTH SECTION */}
      <section className="forms-section">
        <div className="form-card">
          <h3>Login</h3>
          <p>Access your account to use the platform.</p>
          <button className="form-button" onClick={() => navigate("/login")}>
            Go to Login
          </button>
        </div>

        <div className="form-card">
          <h3>Register</h3>
          <p>Create an account to get started.</p>
          <button className="form-button" onClick={() => navigate("/register")}>
            Create Account
          </button>
        </div>
      </section>

    </div>
  );
}