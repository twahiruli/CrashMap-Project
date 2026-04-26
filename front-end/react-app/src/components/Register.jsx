import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    repPassword: "",
    tos: false,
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
    setMessage("");

    if (
      !formData.username ||
      !formData.email ||
      !formData.password ||
      !formData.repPassword
    ) {
      alert("Please fill in all fields.");
      return;
    }

    if (!formData.email.match(emailRegex)) {
      alert("Invalid email address.");
      return;
    }

    if (formData.password.length < 8) {
      alert("Password must be at least 8 characters.");
      return;
    }

    if (formData.password !== formData.repPassword) {
      alert("Passwords do not match.");
      return;
    }

    if (!formData.tos) {
      alert("Please accept the Terms and Conditions.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.username,
          email: formData.email,
          passwordHash: formData.password,
          role: "USER",
        }),
      });

      const result = await response.text();

      if (!response.ok) {
        setMessage(`Error: ${result}`);
        return;
      }

      setMessage(result);

      // ✅ Redirect after success
      if (result.toLowerCase().includes("success")) {
        setTimeout(() => {
          navigate("/login");
        }, 1000);
      }

      setFormData({
        username: "",
        email: "",
        password: "",
        repPassword: "",
        tos: false,
      });

    } catch (error) {
      console.error("Registration error:", error);
      setMessage("Registration failed. Make sure backend is running.");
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
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        }}
      >
        {/* 🔙 Back + Title */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
          <button
            onClick={() => navigate("/")}
            style={{
              padding: "6px 10px",
              borderRadius: "8px",
              border: "1px solid #d1d5db",
              background: "#ffffff",
              cursor: "pointer",
            }}
          >
            ←
          </button>

          <h2 style={{ margin: 0 }}>Create an Account</h2>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <label>Full Name</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            style={{ width: "100%", marginBottom: "12px" }}
          />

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
            value={formData.password}
            onChange={handleChange}
            style={{ width: "100%", marginBottom: "12px" }}
          />

          <label>Re-type password</label>
          <input
            type="password"
            name="repPassword"
            value={formData.repPassword}
            onChange={handleChange}
            style={{ width: "100%", marginBottom: "20px" }}
          />

          <div
            style={{
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <label htmlFor="tos">
              I agree to the Terms of Use and Privacy Policy
            </label>

            <input
              id="tos"
              type="checkbox"
              name="tos"
              checked={formData.tos}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="form-button"
            style={{ marginTop: 16 }}
          >
            Register
          </button>
        </form>

        {message && (
          <div style={{ marginTop: "12px" }}>
            {message}
          </div>
        )}

        <p style={{ marginTop: "16px" }}>
          Already have an account?{" "}
          <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}