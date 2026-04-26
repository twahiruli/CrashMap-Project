import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminApproval() {
  const navigate = useNavigate();

  const [pendingLocations, setPendingLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadPendingLocations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://localhost:8080/api/locations/pending");

      if (!response.ok) {
        throw new Error("Failed to load pending locations.");
      }

      const data = await response.json();
      setPendingLocations(data);
    } catch (err) {
      console.error(err);
      setError("Could not load pending locations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPendingLocations();
  }, []);

  const handleApprove = async (id) => {
    try {
      setMessage("");
      setError("");

      const response = await fetch(`http://localhost:8080/api/locations/approve/${id}`, {
        method: "PUT",
      });

      if (!response.ok) {
        throw new Error("Failed to approve location.");
      }

      setMessage("Location approved successfully.");
      loadPendingLocations();
    } catch (err) {
      console.error(err);
      setError("Could not approve location.");
    }
  };

  const handleReject = async (id) => {
    try {
      setMessage("");
      setError("");

      const response = await fetch(`http://localhost:8080/api/locations/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to reject location.");
      }

      setMessage("Location rejected and removed successfully.");
      loadPendingLocations();
    } catch (err) {
      console.error(err);
      setError("Could not reject location.");
    }
  };

  return (
    <div style={{ padding: "24px", maxWidth: "1000px", margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <button
          onClick={() => navigate("/")}
          style={{
            padding: "10px 16px",
            borderRadius: "8px",
            border: "1px solid #d1d5db",
            background: "#ffffff",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Back
        </button>

        <div style={{ textAlign: "right" }}>
          <h1 style={{ margin: 0 }}>Admin Approval</h1>
          <p style={{ margin: 0, color: "#6b7280" }}>
            Review and manage pending tourist location submissions
          </p>
        </div>
      </div>

      <div
        style={{
          background: "#ffffff",
          borderRadius: "12px",
          padding: "24px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        }}
      >
        <h2 style={{ marginTop: 0 }}>Pending Submissions</h2>

        {message && (
          <p style={{ color: "green", marginBottom: "12px" }}>{message}</p>
        )}

        {error && (
          <p style={{ color: "red", marginBottom: "12px" }}>{error}</p>
        )}

        {loading ? (
          <p>Loading pending locations...</p>
        ) : pendingLocations.length === 0 ? (
          <p style={{ color: "#6b7280" }}>No pending submissions found.</p>
        ) : (
          <div style={{ display: "grid", gap: "16px" }}>
            {pendingLocations.map((location) => (
              <div
                key={location.locationId}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  padding: "16px",
                  background: "#f9fafb",
                }}
              >
                <h3 style={{ marginTop: 0, marginBottom: "8px" }}>
                  {location.name}
                </h3>

                <p style={{ margin: "4px 0" }}>
                  <strong>Category:</strong> {location.category || "Not provided"}
                </p>

                <p style={{ margin: "4px 0" }}>
                  <strong>Description:</strong>{" "}
                  {location.description || "No description provided"}
                </p>

                <p style={{ margin: "4px 0" }}>
                  <strong>Latitude:</strong> {location.latitude}
                </p>

                <p style={{ margin: "4px 0" }}>
                  <strong>Longitude:</strong> {location.longitude}
                </p>

                <p style={{ margin: "4px 0" }}>
                  <strong>Status:</strong> {location.status}
                </p>

                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    marginTop: "14px",
                  }}
                >
                  <button
                    onClick={() => handleApprove(location.locationId)}
                    style={{
                      padding: "10px 14px",
                      borderRadius: "8px",
                      border: "none",
                      background: "#16a34a",
                      color: "#ffffff",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Approve
                  </button>

                  <button
                    onClick={() => handleReject(location.locationId)}
                    style={{
                      padding: "10px 14px",
                      borderRadius: "8px",
                      border: "none",
                      background: "#dc2626",
                      color: "#ffffff",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}