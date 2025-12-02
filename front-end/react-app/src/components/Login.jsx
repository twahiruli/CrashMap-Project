import { useState } from "react";
import { Link } from "react-router-dom";

const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation rules copied from LoginValidation.js :contentReference[oaicite:1]{index=1}
    if (!formData.email || !formData.password) {
      alert("Please fill in both email and password.");
      return;
    }
    if (!formData.email.match(emailRegex)) {
      alert("Invalid e-mail address. Please enter your e-mail again.");
      return;
    }

    const text =
      `Login successful for: ${formData.email}\n` +
      (formData.remember
        ? "User chose to be remembered."
        : "User did not choose to be remembered.");

    console.log(text);
    setMessage(text);
  };

  return (
    <div className="auth-page">
      <div className="form-card">
        <h2>Login</h2>

        <form onSubmit={handleSubmit} noValidate>
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            minLength={8}
            value={formData.password}
            onChange={handleChange}
          />

          <div style={{ marginTop: "8px" }}>
            <input
              id="remember"
              type="checkbox"
              name="remember"
              checked={formData.remember}
              onChange={handleChange}
            />
            <label htmlFor="remember" style={{ marginLeft: "6px" }}>
              Remember me
            </label>
          </div>

          <button type="submit" className="form-button" style={{ marginTop: 16 }}>
            Login
          </button>
        </form>

        {message && (
          <div style={{ whiteSpace: "pre-wrap", marginTop: "12px" }}>
            {message}
          </div>
        )}

        <p style={{ marginTop: "16px" }}>
        Don&apos;t have an account?{" "}
        <Link to="/register">Register here</Link>
        </p>

      </div>
    </div>
  );
}
