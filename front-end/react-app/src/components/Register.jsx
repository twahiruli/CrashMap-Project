import { useState } from "react";

const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;

export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    repPassword: "",
    buyer: false,
    seller: false,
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

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation rules based on RegistrationValidation.js :contentReference[oaicite:2]{index=2}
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

    if (!formData.buyer && !formData.seller) {
      alert("Please check at least one checkbox to be a seller or a buyer.");
      return;
    }

    if (!formData.tos) {
      alert(
        "Please agree to the Terms and Conditions, and Privacy Policy."
      );
      return;
    }

    const text =
      `${formData.username} registered as:\n` +
      (formData.buyer ? "buyer\n" : "") +
      (formData.seller ? "seller" : "");

    console.log(text);
    setMessage(text);
  };

  return (
    <div className="auth-page">
      <div className="form-card">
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

          <div style={{ marginTop: "10px" }}>
            <input
              id="buyer"
              type="checkbox"
              name="buyer"
              checked={formData.buyer}
              onChange={handleChange}
            />
            <label htmlFor="buyer" style={{ marginLeft: "6px" }}>
              I want to buy from local attractions.
            </label>
          </div>

          <div style={{ marginTop: "6px" }}>
            <input
              id="seller"
              type="checkbox"
              name="seller"
              checked={formData.seller}
              onChange={handleChange}
            />
            <label htmlFor="seller" style={{ marginLeft: "6px" }}>
              I want to offer tours / experiences.
            </label>
          </div>

          <div style={{ marginTop: "10px" }}>
            <input
              id="tos"
              type="checkbox"
              name="tos"
              checked={formData.tos}
              onChange={handleChange}
            />
            <label htmlFor="tos" style={{ marginLeft: "6px" }}>
              I agree to the Terms of Use and Privacy Policy.
            </label>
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
