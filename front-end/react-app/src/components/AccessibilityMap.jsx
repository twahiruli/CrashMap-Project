import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./AccessibilityMap.css";

export default function AccessibilityMap() {
// Store the current journey choices, fetched route data, and small UI details.
var state1 = useState("");
var fromBorough = state1[0];
var setFromBorough = state1[1];

var state2 = useState("");
var toBorough = state2[0];
var setToBorough = state2[1];

var state3 = useState([]);
var locations = state3[0];
var setLocations = state3[1];

var state4 = useState([]);
var routes = state4[0];
var setRoutes = state4[1];

var state5 = useState(null);
var bestRoute = state5[0];
var setBestRoute = state5[1];

var state6 = useState("all");
var filterMode = state6[0];
var setFilterMode = state6[1];

var state7 = useState(0);
var distanceKm = state7[0];
var setDistanceKm = state7[1];

var state8 = useState("");
var currentTime = state8[0];
var setCurrentTime = state8[1];

var mapRef = useRef(null);
var startMarkerRef = useRef(null);
var endMarkerRef = useRef(null);
var routeLineRef = useRef(null);

useEffect(function () {
// Load the list of available boroughs once so both dropdowns use the same data.
fetch("http://localhost:8080/api/accessibility-locations")
.then(function (response) {
return response.json();
})
.then(function (data) {
setLocations(data);
})
.catch(function (error) {
console.log(error);
});
}, []);

useEffect(function () {
// Create the Leaflet map a single time after the component first renders.
if (mapRef.current) {
return;
}

var map = L.map("map").setView([51.505, -0.09], 11);
mapRef.current = map;

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
maxZoom: 18,
attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);
}, []);

useEffect(function () {
// Keep the displayed London time fresh while the page stays open.
updateTime();

var timer = setInterval(function () {
updateTime();
}, 60000);

return function () {
clearInterval(timer);
};
}, []);

useEffect(function () {
var place;

// Whenever the starting borough changes, move the start marker and redraw the line.
if (!fromBorough || !mapRef.current) {
return;
}

place = findLocation(fromBorough);

if (!place) {
return;
}

if (startMarkerRef.current) {
mapRef.current.removeLayer(startMarkerRef.current);
}

startMarkerRef.current = L.marker([place.latitude, place.longitude])
.addTo(mapRef.current)
.bindPopup("Start: " + fromBorough);

drawLine();
workOutDistance();
}, [fromBorough, locations]);

useEffect(function () {
var place;

// Whenever the destination changes, update the end marker and route summary.
if (!toBorough || !mapRef.current) {
return;
}

place = findLocation(toBorough);

if (!place) {
return;
}

if (endMarkerRef.current) {
mapRef.current.removeLayer(endMarkerRef.current);
}

endMarkerRef.current = L.marker([place.latitude, place.longitude])
.addTo(mapRef.current)
.bindPopup("End: " + toBorough);

drawLine();
workOutDistance();
}, [toBorough, locations]);

function updateTime() {
var now = new Date();
var text = now.toLocaleString("en-GB", {
timeZone: "Europe/London",
hour: "2-digit",
minute: "2-digit",
hour12: false
});

setCurrentTime(text);
}

function findLocation(name) {
var i;

// Match the selected borough name with its latitude and longitude.
for (i = 0; i < locations.length; i++) {
if (locations[i].name === name) {
return locations[i];
}
}

return null;
}

function drawLine() {
// Clear the old line first so the map only shows the latest selection.
if (!mapRef.current) {
return;
}

if (routeLineRef.current) {
mapRef.current.removeLayer(routeLineRef.current);
routeLineRef.current = null;
}

if (startMarkerRef.current && endMarkerRef.current) {
routeLineRef.current = L.polyline(
[startMarkerRef.current.getLatLng(), endMarkerRef.current.getLatLng()],
{ color: "blue", weight: 5 }
).addTo(mapRef.current);

mapRef.current.fitBounds(routeLineRef.current.getBounds(), {
padding: [30, 30]
});
}
}

function workOutDistance() {
var metres;

// Use Leaflet's built-in distance helper to estimate the straight-line distance.
if (!mapRef.current || !startMarkerRef.current || !endMarkerRef.current) {
return;
}

metres = mapRef.current.distance(
startMarkerRef.current.getLatLng(),
endMarkerRef.current.getLatLng()
);

setDistanceKm((metres / 1000).toFixed(2));
}

function startRoute() {
// Guard against incomplete or duplicate selections before calling the API.
if (!fromBorough || !toBorough) {
alert("Please choose both boroughs");
return;
}

if (fromBorough === toBorough) {
alert("Please choose different boroughs");
return;
}

fetch(
"/api/routes?from=" +
encodeURIComponent(fromBorough) +
"&to=" +
encodeURIComponent(toBorough)
)
.then(function (response) {
if (!response.ok) {
throw new Error("Error");
}
return response.json();
})
.then(function (data) {
if (!data || data.length === 0) {
alert("No routes found");
setRoutes([]);
setBestRoute(null);
return;
}

// Sort shortest-first so the first route becomes the recommended option.
data.sort(function (a, b) {
return a.estimatedDurationMinutes - b.estimatedDurationMinutes;
});

setRoutes(data);
setBestRoute(data[0]);
setFilterMode("all");
})
.catch(function (error) {
console.log(error);
alert("Error fetching routes");
});
}

var filteredRoutes = [];
var currentRoute = bestRoute;
var i;

// Keep the sidebar focused on either all routes or the user's chosen transport mode.
if (filterMode === "all") {
filteredRoutes = routes;
} else {
for (i = 0; i < routes.length; i++) {
if (routes[i].mode === filterMode) {
filteredRoutes.push(routes[i]);
}
}
}

if (filteredRoutes.length > 0) {
currentRoute = filteredRoutes[0];
}

return (
<div className="page">
<aside className="left">
<div className="panel">
<h2 className="panelTitle">Journey Info</h2>
<p className="panelText">Select start and end points to see routes.</p>
</div>

<div className="panel">
<h2 className="panelTitle">Accessibility</h2>

<label className="checkRow">
<input
type="checkbox"
checked={currentRoute ? currentRoute.stepFree : false}
readOnly
/>
<span>Step-free access</span>
</label>

<label className="checkRow">
<input
type="checkbox"
checked={currentRoute ? currentRoute.wheelchairAccessible : false}
readOnly
/>
<span>Wheelchair-friendly</span>
</label>

<label className="checkRow">
<input
type="checkbox"
checked={currentRoute ? currentRoute.staffAssistance : false}
readOnly
/>
<span>Staff support</span>
</label>

<label className="checkRow">
<input
type="checkbox"
checked={currentRoute ? currentRoute.audioSupport : false}
readOnly
/>
<span>Audio support</span>
</label>
</div>

<div className="panel">
<h2 className="panelTitle">Journey Summary</h2>

<div className="miniStat">
<span className="miniLabel">Distance</span>
<span className="miniValue">{distanceKm} km</span>
</div>

<div className="miniStat">
<span className="miniLabel">Mode</span>
<span className="miniValue">{currentRoute ? currentRoute.mode : ""}</span>
</div>

<div className="miniStat">
<span className="miniLabel">Time</span>
<span className="miniValue">
{currentRoute ? currentRoute.estimatedDurationMinutes : 0} mins
</span>
</div>

<div className="miniStat lastStat">
<span className="miniLabel">Current time</span>
<span className="miniValue">{currentTime}</span>
</div>
</div>
</aside>

<main className="middle">
<div className="topBar">
<div className="selectGroup">
<label>From</label>
<select
value={fromBorough}
onChange={function (event) {
setFromBorough(event.target.value);
}}
>
<option value="">Select borough</option>
{locations.map(function (loc) {
return (
<option key={loc.id} value={loc.name}>
{loc.name}
</option>
);
})}
</select>
</div>

<div className="selectGroup">
<label>To</label>
<select
value={toBorough}
onChange={function (event) {
setToBorough(event.target.value);
}}
>
<option value="">Select borough</option>
{locations.map(function (loc) {
return (
<option key={loc.id} value={loc.name}>
{loc.name}
</option>
);
})}
</select>
</div>

<button className="buttonroute" onClick={startRoute}>
Start Route
</button>
</div>

<div className="mapPanel">
<div id="map" style={{ height: "100%", width: "100%" }}></div>
</div>
</main>

<aside className="right">
<div className="panel infoPanel">
<h2 className="panelTitle">Route Info</h2>

<div className="infoRow">
<span>Duration</span>
<strong>
{currentRoute ? currentRoute.estimatedDurationMinutes : 0} mins
</strong>
</div>

<div className="infoRow">
<span>Transport</span>
<strong>{currentRoute ? currentRoute.mode : ""}</strong>
</div>

<div className="infoRow">
<span>Distance</span>
<strong>{distanceKm} km</strong>
</div>

<div className="infoRow">
<span>Foot traffic</span>
<strong>{currentRoute ? currentRoute.footTrafficLevel : ""}</strong>
</div>
</div>

{routes.length > 0 ? (
<div className="panel">
<h3 className="sectionHeading">Filter by Mode</h3>
<div className="modeFilter">
<button
className={filterMode === "all" ? "modeBtn active" : "modeBtn"}
onClick={function () {
setFilterMode("all");
}}
>
All Routes
</button>

<button
className={filterMode === "bus" ? "modeBtn active" : "modeBtn"}
onClick={function () {
setFilterMode("bus");
}}
>
Bus
</button>

<button
className={filterMode === "tube" ? "modeBtn active" : "modeBtn"}
onClick={function () {
setFilterMode("tube");
}}
>
Tube
</button>

<button
className={filterMode === "walking" ? "modeBtn active" : "modeBtn"}
onClick={function () {
setFilterMode("walking");
}}
>
Walking
</button>
</div>
</div>
) : null}

<div className="panel">
<h3 className="sectionHeading">Best Route</h3>

{currentRoute ? (
<div className="routeCard bestCard">
<p className="routeTitle">
{currentRoute.startLocation.name} to {currentRoute.endLocation.name}
</p>

<p className="routeMain">
{currentRoute.mode} | {currentRoute.estimatedDurationMinutes} mins
</p>

<p className="trafficLevel">
Foot traffic: <strong>{currentRoute.footTrafficLevel}</strong>
</p>

<p className="accessScore">
Accessibility: <strong>{currentRoute.accessibilityScore}/5</strong>
</p>

<p>Staff support: {currentRoute.staffAssistance ? "Yes" : "No"}</p>
<p>Audio support: {currentRoute.audioSupport ? "Yes" : "No"}</p>
</div>
) : (
<p className="emptyText">No route selected yet.</p>
)}
</div>

<div className="panel">
<h3 className="sectionHeading">Other Routes</h3>

{filteredRoutes.length <= 1 ? (
<p className="emptyText">No other routes available.</p>
) : (
filteredRoutes.slice(1, 4).map(function (route) {
return (
<div key={route.id} className="routeCard">
<p className="routeTitle">{route.mode}</p>
<p className="routeMain">
{route.startLocation.name} to {route.endLocation.name}
</p>
<p className="routeDuration">
{route.estimatedDurationMinutes} mins | {route.footTrafficLevel} traffic
</p>
<p className="accessScore">Score: {route.accessibilityScore}/5</p>
<p>Staff: {route.staffAssistance ? "Yes" : "No"}</p>
<p>Audio: {route.audioSupport ? "Yes" : "No"}</p>
</div>
);
})
)}
</div>
</aside>
</div>
);
}
