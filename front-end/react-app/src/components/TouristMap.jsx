import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import {
  DndContext,
  closestCenter,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const MODE_SPEED_KMH = {
  walk: 4,
  bus: 15,
  train: 30,
};

const MODE_LABEL = {
  walk: "Walking",
  bus: "Bus",
  train: "Train",
};

const MODE_COLOR = {
  walk: "#1d4ed8",
  bus: "#f97316",
  train: "#16a34a",
};

function distanceKm(a, b) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(h));
}

function SortableRouteItem({ attraction }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: attraction.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 10px",
    marginBottom: "6px",
    borderRadius: "8px",
    background: isDragging ? "#e0f2fe" : "#f9fafb",
    boxShadow: isDragging ? "0 2px 6px rgba(0,0,0,0.15)" : "none",
    cursor: "grab",
  };

  return (
    <li ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <span>{attraction.name}</span>
      <span style={{ fontSize: "0.75rem", color: "#888" }}>⋮⋮⋮</span>
    </li>
  );
}

export default function TouristMap() {
  const navigate = useNavigate();

  const mapRef = useRef(null);
  const markerLayerRef = useRef(null);
  const routeLayerRef = useRef(null);

  const [attractions, setAttractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [selectedIds, setSelectedIds] = useState([]);
  const [routeAttractions, setRouteAttractions] = useState([]);
  const [mode, setMode] = useState("walk");
  const [summary, setSummary] = useState({ distanceKm: 0, minutes: 0 });
  const [showAttractions, setShowAttractions] = useState(true);

  const [activeLocation, setActiveLocation] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  const [reviewForm, setReviewForm] = useState({
    reviewerName: "",
    comment: "",
    rating: 5,
  });

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 },
    })
  );

  const updateSummary = (orderedAttractions, currentMode) => {
    if (orderedAttractions.length < 2) {
      setSummary({ distanceKm: 0, minutes: 0 });
      return;
    }

    let totalKm = 0;

    for (let i = 0; i < orderedAttractions.length - 1; i++) {
      totalKm += distanceKm(orderedAttractions[i], orderedAttractions[i + 1]);
    }

    const speed = MODE_SPEED_KMH[currentMode];
    const hours = totalKm / speed;
    const minutes = Math.round(hours * 60);

    setSummary({
      distanceKm: Number(totalKm.toFixed(1)),
      minutes,
    });
  };

  useEffect(() => {
    const loadLocations = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const response = await fetch("http://localhost:8080/api/locations");

        if (!response.ok) {
          throw new Error("Failed to load locations.");
        }

        const data = await response.json();

        const mappedLocations = data.map((item) => ({
          id: String(item.locationId),
          name: item.name,
          lat: item.latitude,
          lng: item.longitude,
          description: item.description || "",
          category: item.category || "",
        }));

        setAttractions(mappedLocations);
      } catch (error) {
        console.error("Error loading tourist locations:", error);
        setLoadError("Could not load tourist attractions.");
      } finally {
        setLoading(false);
      }
    };

    loadLocations();
  }, []);

  useEffect(() => {
    if (mapRef.current) return;

    const map = L.map("map").setView([51.505, -0.09], 11);
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    markerLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const markerLayer = markerLayerRef.current;
    if (!markerLayer) return;

    markerLayer.clearLayers();

    attractions.forEach((a) => {
      const marker = L.marker([a.lat, a.lng]).addTo(markerLayer);

      marker.bindPopup(`
        <div>
          <strong>${a.name}</strong><br/>
          ${a.category || "Tourist place"}<br/>
          ${a.description || ""}
        </div>
      `);
    });
  }, [attractions]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    if (routeAttractions.length < 2) return;

    const latLngs = routeAttractions.map((a) => [a.lat, a.lng]);

    const line = L.polyline(latLngs, {
      color: MODE_COLOR[mode],
      weight: 6,
      opacity: 0.85,
    }).addTo(map);

    routeLayerRef.current = line;
    map.fitBounds(line.getBounds(), { padding: [40, 40] });
  }, [routeAttractions, mode]);

  const loadReviews = async (locationId) => {
    try {
      setReviewLoading(true);
      setReviewError("");
      setReviewMessage("");

      const response = await fetch(
        `http://localhost:8080/api/locations/${locationId}/reviews`
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to load reviews.");
      }

      const data = await response.json();
      setReviews(data);
    } catch (error) {
      console.error(error);
      setReviewError("Could not load reviews.");
      setReviews([]);
    } finally {
      setReviewLoading(false);
    }
  };

  const handleSelectLocation = (location) => {
    setActiveLocation(location);
    loadReviews(location.id);
  };

  const handleReviewChange = (e) => {
    const { name, value } = e.target;

    setReviewForm((prev) => ({
      ...prev,
      [name]: name === "rating" ? Number(value) : value,
    }));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!activeLocation) {
      setReviewError("Please select a location first.");
      return;
    }

    if (!reviewForm.reviewerName.trim() || !reviewForm.comment.trim()) {
      setReviewError("Reviewer name and comment are required.");
      return;
    }

    try {
      setReviewError("");
      setReviewMessage("");

      const response = await fetch(
        `http://localhost:8080/api/locations/${activeLocation.id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reviewerName: reviewForm.reviewerName,
            comment: reviewForm.comment,
            rating: reviewForm.rating,
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to submit review.");
      }

      setReviewMessage("Review submitted successfully.");

      setReviewForm({
        reviewerName: "",
        comment: "",
        rating: 5,
      });

      loadReviews(activeLocation.id);
    } catch (error) {
      console.error(error);
      setReviewError(error.message || "Could not submit review.");
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      setReviewError("");
      setReviewMessage("");

      const response = await fetch(
        `http://localhost:8080/api/reviews/${reviewId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to delete review.");
      }

      setReviewMessage("Review deleted successfully.");

      if (activeLocation) {
        loadReviews(activeLocation.id);
      }
    } catch (error) {
      console.error(error);
      setReviewError(error.message || "Could not delete review.");
    }
  };

  const handleToggleAttraction = (id) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id]
    );
  };

  const handleGenerateRoute = () => {
    const selectedAttractions = attractions.filter((a) =>
      selectedIds.includes(a.id)
    );

    if (selectedAttractions.length < 2) {
      alert("Select at least two attractions to generate a route.");
      return;
    }

    setRouteAttractions(selectedAttractions);
    updateSummary(selectedAttractions, mode);
  };

  const handleModeChange = (newMode) => {
    setMode(newMode);

    if (routeAttractions.length > 1) {
      updateSummary(routeAttractions, newMode);
    }
  };

  const handleHighlightRoute = () => {
    const map = mapRef.current;

    if (!map || !routeLayerRef.current) return;

    map.fitBounds(routeLayerRef.current.getBounds(), { padding: [40, 40] });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    setRouteAttractions((current) => {
      const oldIndex = current.findIndex((a) => a.id === active.id);
      const newIndex = current.findIndex((a) => a.id === over.id);

      const newArr = arrayMove(current, oldIndex, newIndex);
      updateSummary(newArr, mode);
      return newArr;
    });
  };

  const selectedCount = selectedIds.length;

  return (
    <div style={{ padding: "24px" }}>
      <div
        style={{
          marginBottom: "16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <button
          onClick={() => navigate("/")}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "1px solid #d1d5db",
            background: "#ffffff",
            color: "#111827",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Back
        </button>

        <div style={{ textAlign: "right" }}>
          <h1 style={{ margin: 0 }}>Tourist Map</h1>
          <p
            style={{
              margin: 0,
              fontSize: "0.9rem",
              color: "#6b7280",
            }}
          >
            Plan your route between London attractions.
          </p>
        </div>
      </div>

      <div style={{ display: "flex", gap: "24px" }}>
        <div
          style={{
            flex: 2,
            minHeight: "70vh",
            borderRadius: "12px",
            overflow: "hidden",
            boxShadow: "0 2px 10px rgba(0, 0, 0, 0.15)",
          }}
        >
          <div id="map" style={{ width: "100%", height: "100%" }} />
        </div>

        <aside
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <section
            style={{
              padding: "16px",
              borderRadius: "12px",
              background: "#ffffff",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h3 style={{ margin: 0 }}>Attractions</h3>
              <button
                onClick={() => setShowAttractions((v) => !v)}
                style={{
                  padding: "6px 10px",
                  borderRadius: "999px",
                  border: "1px solid #d4d4d4",
                  background: "#f9fafb",
                  cursor: "pointer",
                  fontSize: "0.8rem",
                }}
              >
                {showAttractions ? "Hide" : "Show"}
              </button>
            </div>

            <p style={{ marginTop: "6px", fontSize: "0.9rem", color: "#555" }}>
              Please choose stops for this outing
            </p>

            {loading ? (
              <p style={{ fontSize: "0.9rem", color: "#666" }}>
                Loading attractions...
              </p>
            ) : loadError ? (
              <p style={{ fontSize: "0.9rem", color: "red" }}>{loadError}</p>
            ) : showAttractions ? (
              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: "8px 0 0 0",
                  maxHeight: "220px",
                  overflowY: "auto",
                }}
              >
                {attractions.map((a) => (
                  <li
                    key={a.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginBottom: "6px",
                      gap: "8px",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(a.id)}
                      onChange={() => handleToggleAttraction(a.id)}
                    />

                    <button
                      type="button"
                      onClick={() => handleSelectLocation(a)}
                      style={{
                        background: "none",
                        border: "none",
                        padding: 0,
                        margin: 0,
                        cursor: "pointer",
                        color: activeLocation?.id === a.id ? "#1d4ed8" : "#111827",
                        fontWeight: activeLocation?.id === a.id ? 700 : 400,
                        textAlign: "left",
                      }}
                    >
                      {a.name}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            <button
              onClick={handleGenerateRoute}
              style={{
                marginTop: "12px",
                width: "100%",
                padding: "10px 12px",
                borderRadius: "999px",
                border: "none",
                background: "#1d4ed8",
                color: "white",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Generate Route
            </button>

            <button
              onClick={() => navigate("/suggest-location")}
              style={{
                marginTop: "10px",
                width: "100%",
                padding: "10px 12px",
                borderRadius: "999px",
                border: "1px solid #d1d5db",
                background: "#ffffff",
                color: "#111827",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Suggest New Place
            </button>

            <button
              onClick={() => navigate("/admin")}
              style={{
                marginTop: "10px",
                width: "100%",
                padding: "10px 12px",
                borderRadius: "999px",
                border: "1px solid #d1d5db",
                background: "#ffffff",
                color: "#111827",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Admin Approval Page
            </button>

            <p
              style={{
                marginTop: "8px",
                fontSize: "0.8rem",
                color: "#666",
              }}
            >
              Selected: {selectedCount} attraction{selectedCount !== 1 && "s"}
            </p>
          </section>

          <section
            style={{
              padding: "16px",
              borderRadius: "12px",
              background: "#ffffff",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: "8px" }}>Route Summary</h3>

            {routeAttractions.length > 1 ? (
              <>
                <p style={{ margin: "4px 0" }}>
                  <strong>Distance:</strong> {summary.distanceKm} km
                </p>
                <p style={{ margin: "4px 0" }}>
                  <strong>Estimated Time ({MODE_LABEL[mode]}):</strong>{" "}
                  {summary.minutes} min
                </p>

                <div style={{ marginTop: "10px" }}>
                  <strong>Order of Attractions:</strong>

                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={routeAttractions.map((a) => a.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <ol style={{ paddingLeft: "20px", marginTop: "6px" }}>
                        {routeAttractions.map((a) => (
                          <SortableRouteItem key={a.id} attraction={a} />
                        ))}
                      </ol>
                    </SortableContext>
                  </DndContext>
                </div>
              </>
            ) : (
              <p style={{ fontSize: "0.9rem", color: "#666" }}>
                Generate a route to see distance and estimated time
              </p>
            )}

            <div style={{ marginTop: "12px" }}>
              <p
                style={{
                  margin: "0 0 4px 0",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                }}
              >
                Modes of Transport
              </p>

              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {["walk", "bus", "train"].map((m) => (
                  <button
                    key={m}
                    onClick={() => handleModeChange(m)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: "999px",
                      border:
                        mode === m
                          ? `2px solid ${MODE_COLOR[m]}`
                          : "1px solid #d4d4d4",
                      background: mode === m ? "#eff6ff" : "#ffffff",
                      fontSize: "0.85rem",
                      cursor: "pointer",
                    }}
                  >
                    {MODE_LABEL[m]}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section
            style={{
              padding: "16px",
              borderRadius: "12px",
              background: "#ffffff",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: "8px" }}>Location Reviews</h3>

            {activeLocation ? (
              <>
                <p style={{ margin: "0 0 12px 0", color: "#374151" }}>
                  Viewing reviews for <strong>{activeLocation.name}</strong>
                </p>

                {reviewMessage && (
                  <p style={{ color: "green", marginBottom: "10px" }}>
                    {reviewMessage}
                  </p>
                )}

                {reviewError && (
                  <p style={{ color: "red", marginBottom: "10px" }}>
                    {reviewError}
                  </p>
                )}

                <form onSubmit={handleSubmitReview} style={{ marginBottom: "16px" }}>
                  <input
                    type="text"
                    name="reviewerName"
                    placeholder="Your name"
                    value={reviewForm.reviewerName}
                    onChange={handleReviewChange}
                    style={{
                      width: "100%",
                      padding: "8px",
                      marginBottom: "8px",
                      borderRadius: "8px",
                      border: "1px solid #d1d5db",
                    }}
                  />

                  <textarea
                    name="comment"
                    placeholder="Write your review"
                    value={reviewForm.comment}
                    onChange={handleReviewChange}
                    rows="3"
                    style={{
                      width: "100%",
                      padding: "8px",
                      marginBottom: "8px",
                      borderRadius: "8px",
                      border: "1px solid #d1d5db",
                      resize: "vertical",
                    }}
                  />

                  <select
                    name="rating"
                    value={reviewForm.rating}
                    onChange={handleReviewChange}
                    style={{
                      width: "100%",
                      padding: "8px",
                      marginBottom: "10px",
                      borderRadius: "8px",
                      border: "1px solid #d1d5db",
                    }}
                  >
                    <option value={1}>1 Star</option>
                    <option value={2}>2 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={5}>5 Stars</option>
                  </select>

                  <button
                    type="submit"
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "999px",
                      border: "none",
                      background: "#1d4ed8",
                      color: "white",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Submit Review
                  </button>
                </form>

                <div>
                  <h4 style={{ margin: "0 0 8px 0" }}>Existing Reviews</h4>

                  {reviewLoading ? (
                    <p style={{ color: "#666" }}>Loading reviews...</p>
                  ) : reviews.length === 0 ? (
                    <p style={{ color: "#666" }}>No reviews yet.</p>
                  ) : (
                    <div style={{ display: "grid", gap: "10px" }}>
                      {reviews.map((review) => (
                        <div
                          key={review.reviewId}
                          style={{
                            border: "1px solid #e5e7eb",
                            borderRadius: "10px",
                            padding: "10px",
                            background: "#f9fafb",
                          }}
                        >
                          <p style={{ margin: "0 0 4px 0", fontWeight: 600 }}>
                            {review.reviewerName} — {review.rating}/5
                          </p>

                          <p style={{ margin: "0 0 8px 0", color: "#374151" }}>
                            {review.comment}
                          </p>

                          <button
                            type="button"
                            onClick={() => handleDeleteReview(review.reviewId)}
                            style={{
                              padding: "6px 10px",
                              borderRadius: "8px",
                              border: "none",
                              background: "#dc2626",
                              color: "white",
                              cursor: "pointer",
                              fontSize: "0.85rem",
                            }}
                          >
                            Delete Review
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <p style={{ color: "#666" }}>
                Select a location from the attractions list to view and submit reviews.
              </p>
            )}
          </section>

          <section
            style={{
              padding: "12px 16px",
              borderRadius: "12px",
              background: "#ffffff",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            }}
          >
            <button
              onClick={handleHighlightRoute}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "999px",
                border: "none",
                background: "#111827",
                color: "white",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Highlight Route on Map
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}