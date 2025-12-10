import "./Home.css";
import { Link } from "react-router-dom";


export default function Home() {
  return (
    <div className="home-container">

      {/* Navbar */}
      <nav className="navbar">
      <div className="nav-left">
      <Link to="/" className="nav-item active">Home</Link>
      <Link to="/map" className="nav-item">Tourist Map</Link>
      <Link to="/counmap" className="nav-item">Council Map</Link>
      <Link to="/accmap" className="nav-item">Accessibility Map</Link>
      <Link to="/stumap" className="nav-item">Student Map</Link>
      

      </div>

      <div className="nav-right">
      <Link to="/login" className="nav-item">Log In</Link>
      <Link to="/register" className="nav-item">Register</Link>
      <Link to="/about" className="nav-item">About</Link>
      </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero">
        <img
          src="Hero.JPG"
          alt="City skyline"
          className="hero-image"
        />

        <div className="hero-content">
          <h1>Explore Your<br />City Smarter</h1>
          <p>Map your route. Discover more.<br />Travel efficiently.</p>

         <Link to="/map" className="hero-button">Get Started</Link>

        </div>
      </section>

      {/* FEATURES */}
      <section className="features">
        <div className="feature-card">
          <span className="feature-icon">📍</span>
          <h3>Smarter Routes</h3>
          <p>Shows fastest route<br />between attractions.</p>
        </div>

        <div className="feature-card">
          <span className="feature-icon">🗺️</span>
          <h3>Interactive Map</h3>
          <p>Pan, zoom, highlight<br />points of interest.</p>
        </div>

        <div className="feature-card">
          <span className="feature-icon">🚌</span>
          <h3>Transport Modes</h3>
          <p>Walking, bus, or train<br />options.</p>
        </div>
      </section>

      {/* LOGIN + REGISTER */}
      <section className="forms-section">

        <div className="form-card">
          <h3>Login</h3>
          <label>Email</label>
          <input type="email" placeholder="Enter email" />

          <label>Password</label>
          <input type="password" placeholder="Enter password" />

          <button className="form-button">Login</button>
        </div>

        <div className="form-card">
          <h3>Create an Account</h3>
          <label>Full Name</label>
          <input type="text" placeholder="Your name" />

          <label>Email</label>
          <input type="email" placeholder="Enter email" />

          <button className="form-button">Sign Up</button>
        </div>

      </section>

    </div>
  );
}
