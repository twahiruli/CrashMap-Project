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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      alert("Please fill in both email and password.");
      return;
    }

    if (!formData.email.match(emailRegex)) {
      alert("Invalid e-mail address. Please enter your e-mail again.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          passwordHash: formData.password,
        }),
      });

      const result = await response.text();
      setMessage(result);
      console.log(result);
    } catch (error) {
      console.error(error);
      setMessage("Login failed.");
    }
  };

  return (
    <div
      className="auth-page"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: "#f9fafb",
        padding: "16px",
      }}
    >
      <div
        className="form-card"
        style={{
          width: "100%",
          maxWidth: "500px",
          padding: "32px",
          borderRadius: "12px",
          background: "#ffffff",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
        }}
      >
        <h2>Login</h2>

        <form onSubmit={handleSubmit} noValidate>
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            style={{ width: "100%", marginBottom: "12px" }}
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            minLength={8}
            value={formData.password}
            onChange={handleChange}
            style={{ width: "100%", marginBottom: "20px" }}
          />

          <div
            style={{
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <label htmlFor="remember" style={{ marginRight: "12px" }}>
              Remember me
            </label>

            <input
              id="remember"
              type="checkbox"
              name="remember"
              checked={formData.remember}
              onChange={handleChange}
              style={{ width: "18px", height: "18px" }}
            />
          </div>

          <button
            type="submit"
            className="form-button"
            style={{
              width: "100%",
              padding: "12px",
              marginTop: "10px",
              background: "#1d4ed8",
              color: "white",
              fontWeight: 600,
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
            }}
          >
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