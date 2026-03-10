import { useState } from "react";

const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;

export default function Register() {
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
      alert("Please fill in all text fields.");
      return;
    }

    if (!formData.email.match(emailRegex)) {
      alert("Invalid e-mail address. Please enter your e-mail again.");
      return;
    }

    if (formData.password.length < 8) {
      alert("Password is too short. Please select another password.");
      return;
    }

    if (formData.password !== formData.repPassword) {
      alert("Passwords do not match. Please retry.");
      return;
    }

    if (!formData.tos) {
      alert("Please agree to the Terms and Conditions, and Privacy Policy.");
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

      setFormData({
        username: "",
        email: "",
        password: "",
        repPassword: "",
        tos: false,
      });
    } catch (error) {
      console.error("Registration error:", error);
      setMessage("Registration failed. Please make sure the backend is running.");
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
        <h2>Create an Account</h2>

        <form onSubmit={handleSubmit} noValidate>
          <label>Full Name</label>
          <input
            type="text"
            name="username"
            maxLength={50}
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
            minLength={8}
            value={formData.password}
            onChange={handleChange}
            style={{ width: "100%", marginBottom: "12px" }}
          />

          <label>Re-type password</label>
          <input
            type="password"
            name="repPassword"
            minLength={8}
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
            <label htmlFor="tos" style={{ marginRight: "12px" }}>
              I agree to the Terms of Use and Privacy Policy.
            </label>

            <input
              id="tos"
              type="checkbox"
              name="tos"
              checked={formData.tos}
              onChange={handleChange}
              style={{ width: "18px", height: "18px" }}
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
          <div style={{ whiteSpace: "pre-wrap", marginTop: "12px" }}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}