import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./style.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

const API_BASE_URL = "http://localhost:8080";

const radiusClusters = {
  "Barking and Dagenham": [{ lat: 51.554117, lng: 0.150505, radius: 1300 }],
  "Barnet": [{ lat: 51.6, lng: -0.19, radius: 1300 }],
  "Bexley": [{ lat: 51.45, lng: 0.15, radius: 1300 }],
  "Brent": [{ lat: 51.563996, lng: -0.2759064, radius: 1300 }],
  "Bromley": [{ lat: 51.402805, lng: 0.014814, radius: 1300 }],
  "Camden": [
    { lat: 51.54, lng: -0.14, radius: 800 }],
  "City of London": [{ lat: 51.515618, lng: -0.091998, radius: 400 }],
  "City of Westminster": [{ lat: 51.507265, lng: -0.127833, radius: 400 }],
  "Croydon": [{ lat: 51.371305, lng: -0.101957, radius: 1300 }],
  "Enfield": [{ lat: 51.652085, lng: -0.081017, radius: 1300 }],
  "Greenwich": [{ lat: 51.482085, lng: -0.004542, radius: 1300 }],
  "Hackney": [{ lat: 51.54324, lng: -0.049362, radius: 1200 }],
  "Hammersmith and Fulham": [{ lat: 51.498314, lng: -0.227878, radius: 700 }],
  "Haringey": [{ lat: 51.601474, lng: -0.111781, radius: 1300 }],
  "Havering": [{ lat: 51.557926, lng: 0.249813, radius: 1300 }],
  "Hillingdon": [{ lat: 51.542519, lng: -0.448335, radius: 1300 }],
  "Hounslow": [{ lat: 51.468613, lng: -0.361347, radius: 1300 }],
  "Islington": [{ lat: 51.538429, lng: -0.099905, radius: 1300 }],
  "Kingston Upon Thames": [{ lat: 51.409628, lng: -0.306262, radius: 1300 }],
  "Lambeth": [{ lat: 51.409628, lng: -0.306262, radius: 1300 }],
  "Lewisham": [{ lat: 51.462429, lng: -0.010179, radius: 1300 }],
  "Merton": [{ lat: 51.41087, lng: -0.188097, radius: 1300 }],
  "Newham": [{ lat: 51.530016, lng: 0.029309, radius: 1300 }],
  "Redbridge": [{ lat: 51.57632, lng: 0.04541, radius: 1300 }],
  "Richmond Upon Thames": [{ lat: 51.440553, lng: -0.307639, radius: 1300 }],
  "Southwark": [{ lat: 51.506135, lng: -0.101138, radius: 1300 }],
  "Sutton": [{ lat: 51.357464, lng: -0.173627, radius: 1300 }],
  "Waltham Forest": [{ lat: 51.58447, lng: -0.018819, radius: 1300 }],
  "Wandsworth": [{ lat: 51.457027, lng: -0.193261, radius: 1300 }],
};

const CouncilMap = () => {
  const mapRef = useRef(null);
  const mapContainerRef = useRef(null);
  const clusterLayerRef = useRef(null);
  const accidentLayerRef = useRef(null);
  const currentLayerRef = useRef(null);

  const [selectedBorough, setSelectedBorough] = useState("Barking and Dagenham");
  const [boroughs, setBoroughs] = useState([]);
  const [accidents, setAccidents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!mapRef.current && mapContainerRef.current) {
      const map = L.map(mapContainerRef.current).setView([51.505, -0.09], 10);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      clusterLayerRef.current = L.layerGroup().addTo(map);
      accidentLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [boroughResponse, accidentResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/boroughs`),
          fetch(`${API_BASE_URL}/api/accidents`),
        ]);

        if (!boroughResponse.ok) {
          throw new Error("Failed to fetch boroughs");
        }

        if (!accidentResponse.ok) {
          throw new Error("Failed to fetch accidents");
        }

        const boroughData = await boroughResponse.json();
        const accidentData = await accidentResponse.json();

        setBoroughs(boroughData);
        setAccidents(accidentData);
      } catch (err) {
        console.error("Backend fetch error:", err);
        setError("Could not load backend data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);
  const getAccidentLat = (accident) =>
    accident.latitude ?? accident.lat ?? accident.y ?? null;

  const getAccidentLng = (accident) =>
    accident.longitude ?? accident.lng ?? accident.lon ?? accident.x ?? null;

  const getAccidentBorough = (accident) =>
    accident.boroughName ??
    accident.borough ??
    accident.boroughDto?.name ??
    accident.boroughDTO?.name ??
    accident.boroughEntity?.name ??
    "";

  const showAccidents = (borough, cluster) => {
    if (!accidentLayerRef.current || !mapRef.current) return;

    accidentLayerRef.current.clearLayers();

    const boroughAccidents = accidents.filter((accident) => {
      const accidentBorough = getAccidentBorough(accident);
      return accidentBorough === borough;
    });

    boroughAccidents.forEach((accident) => {
      const lat = getAccidentLat(accident);
      const lng = getAccidentLng(accident);

      if (lat == null || lng == null) return;

      const distance = mapRef.current.distance(
        [lat, lng],
        [cluster.lat, cluster.lng]
      );

      if (distance <= cluster.radius) {
        L.marker([lat, lng])
          .addTo(accidentLayerRef.current)
          .bindPopup(
            `
              <div>
                <strong>Accident</strong><br />
                Borough: ${borough}<br />
                Latitude: ${lat}<br />
                Longitude: ${lng}
              </div>
            `
          );
      }
    });
  };

  const showClusters = (borough) => {
    if (!clusterLayerRef.current || !accidentLayerRef.current || !mapRef.current) {
      return;
    }

    clusterLayerRef.current.clearLayers();
    accidentLayerRef.current.clearLayers();

    const clusters = radiusClusters[borough];
    if (!clusters) return;

    clusters.forEach((cluster) => {
      const circle = L.circle([cluster.lat, cluster.lng], {
        radius: cluster.radius,
        color: "#87CEEB",
        fillColor: "#87CEEB",
        fillOpacity: 0.3,
      }).addTo(clusterLayerRef.current);

      circle.on("click", () => {
        mapRef.current.setView([cluster.lat, cluster.lng], 14);
        showAccidents(borough, cluster);
      });
    });
  };

  const findSelection = async () => {
    if (!mapRef.current) return;

    try {
      setError("");

      const response = await fetch(`/${selectedBorough}.geojson`);
      if (!response.ok) {
        throw new Error(`Could not load GeoJSON for ${selectedBorough}`);
      }

      const data = await response.json();

      if (currentLayerRef.current) {
        mapRef.current.removeLayer(currentLayerRef.current);
      }

      currentLayerRef.current = L.geoJSON(data, {
        style: {
          color: "blue",
          weight: 3,
          fillOpacity: 0,
        },
      }).addTo(mapRef.current);

      mapRef.current.fitBounds(currentLayerRef.current.getBounds());
      showClusters(selectedBorough);
    } catch (err) {
      console.error("GeoJSON load error:", err);
      setError(`Could not load map boundary for ${selectedBorough}.`);
    }
  };

  const boroughOptions =
    boroughs.length > 0
      ? boroughs.map((borough, index) => {
          const value =
            borough.name ??
            borough.boroughName ??
            borough.label ??
            `Borough ${index + 1}`;

          return value;
        })
      : Object.keys(radiusClusters);
        return (
    <div className="container">
      <div className="sidebar">
        <header className="Heading">
          <h1>CrashMap</h1>
          <button className="back-button" type="button">
            Back
          </button>
        </header>

        <p>Select a borough to view crash clusters and accident locations.</p>

        {loading && <p>Loading backend data...</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}

        <select
          id="count"
          value={selectedBorough}
          onChange={(e) => setSelectedBorough(e.target.value)}
        >
          {boroughOptions.map((borough) => (
            <option key={borough} value={borough}>
              {borough}
            </option>
          ))}
        </select>

        <button className="button" onClick={findSelection} type="button">
          Load Borough
        </button>
      </div>

      <div
        id="map"
        ref={mapContainerRef}
        style={{ height: "100vh", width: "100%" }}
      />
    </div>
  );
};

export default CouncilMap;
