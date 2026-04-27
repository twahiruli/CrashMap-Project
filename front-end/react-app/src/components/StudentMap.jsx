import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./StudentMap.css";

const boroughCoordinates = {
  southwark: [51.498, -0.098],
  westminster: [51.497, -0.137],
  camden: [51.529, -0.126],
  cityoflondon: [51.515, -0.092],
  towerhamlets: [51.520, -0.029],
  lambeth: [51.495, -0.116],
  hackney: [51.545, -0.055],
  islington: [51.536, -0.103],
};

const transportNetwork = {
  southwark: { cityoflondon: { c: 3, d: 2, t: 10 }, westminster: { c: 4, d: 3, t: 15 }, lambeth: { c: 2, d: 1, t: 5 } },
  westminster: { southwark: { c: 4, d: 3, t: 15 }, camden: { c: 5, d: 5, t: 25 }, cityoflondon: { c: 4, d: 3, t: 15 }, lambeth: { c: 3, d: 2, t: 10 } },
  cityoflondon: { southwark: { c: 3, d: 2, t: 10 }, westminster: { c: 4, d: 3, t: 15 }, camden: { c: 4, d: 4, t: 20 }, towerhamlets: { c: 2, d: 2, t: 8 }, islington: { c: 3, d: 3, t: 12 } },
  camden: { cityoflondon: { c: 4, d: 4, t: 20 }, westminster: { c: 5, d: 5, t: 25 }, islington: { c: 2, d: 2, t: 8 }, hackney: { c: 3, d: 3, t: 12 } },
  towerhamlets: { cityoflondon: { c: 2, d: 2, t: 8 }, hackney: { c: 2, d: 2, t: 10 } },
  lambeth: { southwark: { c: 2, d: 1, t: 5 }, westminster: { c: 3, d: 2, t: 10 } },
  hackney: { towerhamlets: { c: 2, d: 2, t: 10 }, camden: { c: 3, d: 3, t: 12 }, islington: { c: 2, d: 2, t: 8 } },
  islington: { cityoflondon: { c: 3, d: 3, t: 12 }, camden: { c: 2, d: 2, t: 8 }, hackney: { c: 2, d: 2, t: 8 } },
};

function formatName(borough) {
  return borough
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ")
    .replace("Cityoflondon", "City of London");
}

function dijkstra(start, dest) {
  const dist = {};
  const prev = {};
  const nodes = new Set(Object.keys(boroughCoordinates));

  Object.keys(boroughCoordinates).forEach((b) => {
    dist[b] = Infinity;
    prev[b] = null;
  });
  dist[start] = 0;

  while (nodes.size) {
    let curr = null;
    let min = Infinity;
    nodes.forEach((n) => {
      if (dist[n] < min) {
        min = dist[n];
        curr = n;
      }
    });

    if (curr === dest || !curr) break;
    nodes.delete(curr);

    if (transportNetwork[curr]) {
      Object.keys(transportNetwork[curr]).forEach((n) => {
        const newDist = dist[curr] + transportNetwork[curr][n].c;
        if (newDist < dist[n]) {
          dist[n] = newDist;
          prev[n] = curr;
        }
      });
    }
  }

  const path = [];
  for (let curr = dest; curr !== null; curr = prev[curr]) {
    path.unshift(curr);
  }
  if (path.length < 2) return null;

  let cost = 0;
  let distance = 0;
  let time = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const conn = transportNetwork[path[i]][path[i + 1]];
    cost += conn.c;
    distance += conn.d;
    time += conn.t;
  }

  return { path, cost, distance, time };
}

function bfsAlternatives(start, dest, avoidPath, maxRoutes, maxDepth) {
  const alts = [];
  const queue = [{ p: [start], c: 0, d: 0, t: 0 }];

  while (queue.length && alts.length < maxRoutes) {
    const curr = queue.shift();
    const last = curr.p[curr.p.length - 1];

    if (
      last === dest &&
      curr.p.length > 1 &&
      !pathsEqual(curr.p, avoidPath)
    ) {
      alts.push({ path: [...curr.p], cost: curr.c, distance: curr.d, time: curr.t });
      continue;
    }

    if (curr.p.length >= maxDepth || !transportNetwork[last]) continue;

    Object.keys(transportNetwork[last]).forEach((n) => {
      if (!curr.p.includes(n)) {
        const conn = transportNetwork[last][n];
        queue.push({
          p: [...curr.p, n],
          c: curr.c + conn.c,
          d: curr.d + conn.d,
          t: curr.t + conn.t,
        });
      }
    });
  }

  return alts.sort((a, b) => a.cost - b.cost);
}

function pathsEqual(p1, p2) {
  return p1.length === p2.length && p1.every((v, i) => v === p2[i]);
}

export default function StudentMap() {
  const mapRef = useRef(null);
  const startMarkerRef = useRef(null);
  const destMarkerRef = useRef(null);
  const routeLinesRef = useRef([]);
  const routeMarkersRef = useRef([]);

  const [startPoint, setStartPoint] = useState("camden");
  const [destination, setDestination] = useState("southwark");
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mapRef.current) return;

    const map = L.map("student-map").setView([51.505, -0.09], 12);
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    createMarker(map, "camden", "start", startMarkerRef);
    createMarker(map, "southwark", "dest", destMarkerRef);
    map.fitBounds(
      [boroughCoordinates.camden, boroughCoordinates.southwark],
      { padding: [50, 50] }
    );

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  function createMarker(map, borough, type, ref) {
    const colors = { start: "#2ecc71", dest: "#e74c3c", waypoint: "#3498db" };
    const size = type === "waypoint" ? 15 : 20;
    const icon = L.divIcon({
      html: `<div style="background:${colors[type]};width:${size}px;height:${size}px;border-radius:50%;border:2px solid white;box-shadow:0 2px 5px rgba(0,0,0,0.3)"></div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });

    const marker = L.marker(boroughCoordinates[borough], { icon })
      .addTo(map)
      .bindPopup(
        `${type === "start" ? "Start" : type === "dest" ? "Destination" : "Via"}: ${formatName(borough)}`
      );

    if (ref) ref.current = marker;
    return marker;
  }

  function clearMap() {
    const map = mapRef.current;
    if (!map) return;
    routeLinesRef.current.forEach((l) => map.removeLayer(l));
    routeMarkersRef.current.forEach((m) => map.removeLayer(m));
    routeLinesRef.current = [];
    routeMarkersRef.current = [];
  }

  function updateMarkers(start, dest) {
    const map = mapRef.current;
    if (!map) return;
    if (startMarkerRef.current) map.removeLayer(startMarkerRef.current);
    if (destMarkerRef.current) map.removeLayer(destMarkerRef.current);
    createMarker(map, start, "start", startMarkerRef);
    createMarker(map, dest, "dest", destMarkerRef);
    map.fitBounds(
      [boroughCoordinates[start], boroughCoordinates[dest]],
      { padding: [50, 50] }
    );
  }

  function drawRoute(path) {
    const map = mapRef.current;
    if (!map) return;
    clearMap();

    const latLngs = path.map((b) => boroughCoordinates[b]);
    const line = L.polyline(latLngs, {
      color: "#3498db",
      weight: 5,
      opacity: 0.7,
    }).addTo(map);
    routeLinesRef.current.push(line);

    for (let i = 1; i < path.length - 1; i++) {
      const marker = createMarker(map, path[i], "waypoint", null);
      routeMarkersRef.current.push(marker);
    }

    map.fitBounds(L.latLngBounds(latLngs), { padding: [20, 20] });
  }

  function handleFindRoutes() {
    if (startPoint === destination) {
      alert("Select different points");
      return;
    }

    setLoading(true);
    clearMap();
    updateMarkers(startPoint, destination);

    setTimeout(() => {
      const cheapest = dijkstra(startPoint, destination);
      const foundRoutes = [];

      if (cheapest) {
        foundRoutes.push({ ...cheapest, isCheapest: true, desc: "Cheapest route" });
      }

      const alts = bfsAlternatives(
        startPoint,
        destination,
        cheapest?.path || [],
        5,
        4
      );

      alts.forEach((alt, i) => {
        foundRoutes.push({ ...alt, isCheapest: false, desc: `Alternative ${i + 1}` });
      });

      const sorted = foundRoutes.sort((a, b) => a.cost - b.cost);
      setRoutes(sorted);

      if (sorted.length > 0) {
        setSelectedRoute(sorted[0]);
        setSelectedIndex(0);
        drawRoute(sorted[0].path);
      }

      setLoading(false);
    }, 500);
  }

  function handleSelectRoute(route, index) {
    setSelectedRoute(route);
    setSelectedIndex(index);
    drawRoute(route.path);
  }

  return (
    <div className="student-page">
      <div className="sidebar">
        <div className="header">
          <h1>Student Map</h1>
          <p>Find the cheapest routes</p>
        </div>

        <div className="routesearch">
          <div className="formgroup">
            <label>Starting Point</label>
            <select
              value={startPoint}
              onChange={(e) => setStartPoint(e.target.value)}
            >
              <option value="southwark">Southwark</option>
              <option value="westminster">Westminster</option>
              <option value="camden">Camden</option>
              <option value="cityoflondon">City of London</option>
              <option value="towerhamlets">Tower Hamlets</option>
              <option value="lambeth">Lambeth</option>
              <option value="islington">Islington</option>
              <option value="hackney">Hackney</option>
            </select>
          </div>

          <div className="formgroup">
            <label>Destination</label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            >
              <option value="southwark">Southwark</option>
              <option value="westminster">Westminster</option>
              <option value="camden">Camden</option>
              <option value="cityoflondon">City of London</option>
              <option value="towerhamlets">Tower Hamlets</option>
              <option value="lambeth">Lambeth</option>
              <option value="islington">Islington</option>
              <option value="hackney">Hackney</option>
            </select>
          </div>

          <button onClick={handleFindRoutes}>Find Cheapest Routes</button>
        </div>

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Finding the cheapest routes...</p>
          </div>
        )}

        <div className="routesbox">
          <div className="routesheader">
            <h2>Available Routes</h2>
            <span className="routecount">{routes.length}</span>
          </div>

          <div id="routeslist">
            {routes.length === 0 ? (
              <p className="instructions">
                Select locations and click "Find Cheapest Routes" to see available routes
              </p>
            ) : (
              routes.map((route, i) => (
                <div
                  key={i}
                  className={`route-card ${route.isCheapest ? "cheapest" : ""} ${selectedIndex === i ? "selected" : ""}`}
                  onClick={() => handleSelectRoute(route, i)}
                >
                  <div className="route-title">
                    {route.isCheapest ? "Cheapest Route" : `Option ${i + 1}`}
                  </div>
                  <div style={{ fontSize: "12px", color: "#888", marginBottom: "8px" }}>
                    {route.desc}
                  </div>
                  <div className="route-path">
                    {route.path.map(formatName).join(" → ")}
                  </div>
                  <div className="route-details">
                    <div className="route-detail">{route.time} min</div>
                    <div className="route-detail">{route.distance} km</div>
                    <div className="route-detail">£{route.cost}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mapbox">
        <div id="student-map" style={{ height: "100%", width: "100%" }} />

        <div className="mapinfo">
          <h3>Key</h3>
          <div className="Key">
            <div className="keyitem">
              <div className="keycolour startcolour"></div>
              <span>Start</span>
            </div>
            <div className="keyitem">
              <div className="keycolour destinationcolour"></div>
              <span>Destination</span>
            </div>
            <div className="keyitem">
              <div className="keycolour selectroutecolour"></div>
              <span>Selected Route</span>
            </div>
          </div>
        </div>

        {selectedRoute && (
          <div className="routedetails">
            <h3>{selectedRoute.isCheapest ? "Cheapest Route" : `Option ${selectedIndex + 1}`}</h3>
            <div className="detailrow">
              <span className="detaillabel">Cost:</span>
              <span className="detailvalue">£{selectedRoute.cost}</span>
            </div>
            <div className="detailrow">
              <span className="detaillabel">Distance:</span>
              <span className="detailvalue">{selectedRoute.distance} km</span>
            </div>
            <div className="detailrow">
              <span className="detaillabel">Duration:</span>
              <span className="detailvalue">{selectedRoute.time} min</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}