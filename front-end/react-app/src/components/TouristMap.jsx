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

// London attractions with latitude and longitude
const ATTRACTIONS = [
  { id: "tower", name: "Tower of London", lat: 51.5081, lng: -0.0759 },
  { id: "londonEye", name: "London Eye", lat: 51.5033, lng: -0.1195 },
  { id: "buckingham", name: "Buckingham Palace", lat: 51.5014, lng: -0.1419 },
  { id: "britishMuseum", name: "British Museum", lat: 51.5194, lng: -0.127 },
  { id: "westminster", name: "Westminster Abbey", lat: 51.4993, lng: -0.1273 },
  { id: "stPauls", name: "St Paul’s Cathedral", lat: 51.5138, lng: -0.0984 },
  { id: "hydePark", name: "Hyde Park", lat: 51.5073, lng: -0.1657 },
  { id: "camden", name: "Camden Market", lat: 51.541, lng: -0.1467 },
  { id: "trafalgar", name: "Trafalgar Square", lat: 51.5080, lng: -0.1281 },
  { id: "greenwich", name: "Greenwich Park", lat: 51.4769, lng: 0.0005 },
];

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

// Haversine distance converted to km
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
    padding: "6px 8px",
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
  const routeLayerRef = useRef(null);

  const [selectedIds, setSelectedIds] = useState([]);
  const [routeAttractions, setRouteAttractions] = useState([]);
  const [mode, setMode] = useState("walk");
  const [summary, setSummary] = useState({ distanceKm: 0, minutes: 0 });
  const [showAttractions, setShowAttractions] = useState(true);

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
      distanceKm: totalKm.toFixed(1),
      minutes,
    });
  };

  useEffect(() => {
    if (mapRef.current) return;

    const map = L.map("map").setView([51.505, -0.09], 12);
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    ATTRACTIONS.forEach((a) => {
      const marker = L.marker([a.lat, a.lng]).addTo(map);
      marker.bindPopup(`<b>${a.name}</b>`);
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    if (!routeAttractions.length) return;

    const latLngs = routeAttractions.map((a) => [a.lat, a.lng]);

    const line = L.polyline(latLngs, {
      color: MODE_COLOR[mode],
      weight: 6,
      opacity: 0.85,
    }).addTo(map);

    routeLayerRef.current = line;
    map.fitBounds(line.getBounds(), { padding: [40, 40] });
  }, [routeAttractions, mode]);

  const handleToggleAttraction = (id) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id]
    );
  };

  const handleGenerateRoute = () => {
    const selectedAttractions = ATTRACTIONS.filter((a) =>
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
      {/* Top bar with back button */}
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

      {/* Main layout */}
      <div style={{ display: "flex", gap: "24px" }}>
        {/* Map panel */}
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

        {/* Sidebar */}
        <aside
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          {/* Attractions */}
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

            {showAttractions && (
              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: "8px 0 0 0",
                  maxHeight: "200px",
                  overflowY: "auto",
                }}
              >
                {ATTRACTIONS.map((a) => (
                  <li
                    key={a.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginBottom: "6px",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(a.id)}
                      onChange={() => handleToggleAttraction(a.id)}
                      style={{ marginRight: "8px" }}
                    />
                    <span>{a.name}</span>
                  </li>
                ))}
              </ul>
            )}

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

          {/* Route summary */}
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
                      <ol
                        style={{
                          paddingLeft: "20px",
                          marginTop: "6px",
                        }}
                      >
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

          {/* Highlight route */}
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