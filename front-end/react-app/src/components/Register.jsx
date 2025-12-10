import { useState } from "react";

const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;//checks if an email is in a valid format

export default function Register() {//defines component
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    repPassword: "",
    tos: false,
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {//This function gets called whenever any input changes
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation rules based on RegistrationValidation.js 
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
      alert(
        "Please agree to the Terms and Conditions, and Privacy Policy."
      );
      return;
    }

    const text =
      `${formData.username} registered as:\n` 

    console.log(text);
    setMessage(text);
  };

  return (
    <div className="auth-page"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: "#f9fafb",
        padding: "16px",
      }}
    >
      <div className="form-card"
        style={{
          width: "100%",
          maxWidth: "500px",
          padding: "32px",
          borderRadius: "12px",
          background: "#ffffff",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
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
          />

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

          <label>Re-type password</label>
          <input
            type="password"
            name="repPassword"
            minLength={8}
            value={formData.repPassword}
            onChange={handleChange}
          />

          <div
              style={{
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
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


          <button type="submit" className="form-button" style={{ marginTop: 16 }}>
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
