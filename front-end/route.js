// London borough coordinates
const boroughCoordinates = {
    'southwark': [51.498, -0.098],
    'westminster': [51.497, -0.137],
    'camden': [51.529, -0.126],
    'city-of-london': [51.515, -0.092],
    'tower-hamlets': [51.520, -0.029]
};

// Global variables
let map;
let startMarker, destinationMarker;
let routeLines = [];
let routeMarkers = [];

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Crash Map is loading...');
    initializeMap();
    setupEventListeners();
});

// Initialize the map
function initializeMap() {
    map = L.map('map').setView([51.505, -0.09], 12);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    
    addDefaultMarkers();
}

// Add default markers for Camden to Southwark
function addDefaultMarkers() {
    const start = 'camden';
    const destination = 'southwark';
    
    // Start marker (green)
    startMarker = L.marker(boroughCoordinates[start], {
        icon: L.divIcon({
            className: 'start-marker',
            html: '<div style="background-color: #2ecc71; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        })
    }).addTo(map).bindPopup('Start: Camden');
    
    // Destination marker (red)
    destinationMarker = L.marker(boroughCoordinates[destination], {
        icon: L.divIcon({
            className: 'destination-marker',
            html: '<div style="background-color: #e74c3c; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        })
    }).addTo(map).bindPopup('Destination: Southwark');
    
    map.fitBounds([boroughCoordinates[start], boroughCoordinates[destination]], { padding: [50, 50] });
}

// Set up event listeners
function setupEventListeners() {
    document.getElementById('find-routes').addEventListener('click', findCheapestRoutes);
}

// Main function to find routes
function findCheapestRoutes() {
    const start = document.getElementById('start-point').value;
    const destination = document.getElementById('destination').value;
    
    if (start === destination) {
        alert('Please select different start and destination points.');
        return;
    }
    
    showLoading(true);
    clearMapRoutes();
    updateMarkers(start, destination);
    
    setTimeout(() => {
        const routes = generateRoutes(start, destination);
        displayRoutes(routes);
        showLoading(false);
    }, 1000);
}

// Show/hide loading
function showLoading(show) {
    document.getElementById('loading').style.display = show ? 'block' : 'none';
}

// Update markers
function updateMarkers(start, destination) {
    if (startMarker) map.removeLayer(startMarker);
    if (destinationMarker) map.removeLayer(destinationMarker);
    
    startMarker = L.marker(boroughCoordinates[start], {
        icon: L.divIcon({
            className: 'start-marker',
            html: '<div style="background-color: #2ecc71; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        })
    }).addTo(map).bindPopup('Start: ' + formatBoroughName(start));
    
    destinationMarker = L.marker(boroughCoordinates[destination], {
        icon: L.divIcon({
            className: 'destination-marker',
            html: '<div style="background-color: #e74c3c; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        })
    }).addTo(map).bindPopup('Destination: ' + formatBoroughName(destination));
    
    map.fitBounds([boroughCoordinates[start], boroughCoordinates[destination]], { padding: [50, 50] });
}

// Generate multiple routes from Camden to Southwark
function generateRoutes(start, destination) {
    const routes = [];
    
    // Only generate routes if it's Camden to Southwark
    if (start === 'camden' && destination === 'southwark') {
        // Route 1: Cheapest - Camden → City of London → Southwark
        routes.push({
            path: ['camden', 'city-of-london', 'southwark'],
            cost: 7,
            distance: 6,
            time: 30,
            isCheapest: true,
            description: 'Most efficient route'
        });
        
        // Route 2: Medium price - Camden → Westminster → Southwark
        routes.push({
            path: ['camden', 'westminster', 'southwark'],
            cost: 9,
            distance: 8,
            time: 40,
            isCheapest: false,
            description: 'Via Westminster'
        });
        
        // Route 3: More expensive - Camden → Tower Hamlets → City of London → Southwark
        routes.push({
            path: ['camden', 'tower-hamlets', 'city-of-london', 'southwark'],
            cost: 12,
            distance: 11,
            time: 50,
            isCheapest: false,
            description: 'Scenic route'
        });
        
        // Route 4: Most expensive - Camden → Westminster → City of London → Southwark
        routes.push({
            path: ['camden', 'westminster', 'city-of-london', 'southwark'],
            cost: 13,
            distance: 12,
            time: 55,
            isCheapest: false,
            description: 'Extended route'
        });
        
        // Route 5: Alternative route
        routes.push({
            path: ['camden', 'city-of-london', 'westminster', 'southwark'],
            cost: 11,
            distance: 9,
            time: 45,
            isCheapest: false,
            description: 'Alternative path'
        });
    } else {
        // For other locations, show a simple direct route
        routes.push({
            path: [start, destination],
            cost: 5,
            distance: 4,
            time: 20,
            isCheapest: true,
            description: 'Direct route'
        });
    }
    
    return routes;
}

// Display routes in sidebar
function displayRoutes(routes) {
    const routesList = document.getElementById('routes-list');
    const routeCount = document.getElementById('route-count');
    
    routesList.innerHTML = '';
    routeCount.textContent = routes.length;
    
    if (routes.length === 0) {
        routesList.innerHTML = '<p class="instructions">No routes found between these locations.</p>';
        return;
    }
    
    routes.forEach((route, index) => {
        const routeCard = createRouteCard(route, index);
        routesList.appendChild(routeCard);
    });
    
    if (routes.length > 0) {
        selectRoute(routes[0], 0);
    }
}

// Create route card
function createRouteCard(route, index) {
    const routeCard = document.createElement('div');
    routeCard.className = `route-card ${route.isCheapest ? 'cheapest' : ''}`;
    routeCard.dataset.index = index;
    
    const routeTitle = document.createElement('div');
    routeTitle.className = 'route-title';
    routeTitle.textContent = route.isCheapest ? 'Cheapest Route' : `Option ${index + 1}`;
    
    const routeDescription = document.createElement('div');
    routeDescription.style.fontSize = '12px';
    routeDescription.style.color = '#888';
    routeDescription.style.marginBottom = '8px';
    routeDescription.textContent = route.description;
    
    const routePath = document.createElement('div');
    routePath.className = 'route-path';
    routePath.textContent = route.path.map(borough => formatBoroughName(borough)).join(' → ');
    
    const routeDetails = document.createElement('div');
    routeDetails.className = 'route-details';
    routeDetails.innerHTML = `
        <div class="route-detail">☺ ${route.time} min</div>
        <div class="route-detail">☑ ${route.distance} km</div>
        <div class="route-detail">£${route.cost}</div>
    `;
    
    routeCard.appendChild(routeTitle);
    routeCard.appendChild(routeDescription);
    routeCard.appendChild(routePath);
    routeCard.appendChild(routeDetails);
    
    routeCard.addEventListener('click', () => {
        selectRoute(route, index);
        highlightRouteCard(routeCard);
    });
    
    return routeCard;
}

// Format borough name
function formatBoroughName(borough) {
    return borough.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

// Select route
function selectRoute(route, index) {
    highlightRouteCard(document.querySelector(`.route-card[data-index="${index}"]`));
    drawRouteOnMap(route.path);
    updateRouteDetailsPanel(route);
}

// Highlight route card
function highlightRouteCard(selectedCard) {
    document.querySelectorAll('.route-card').forEach(card => {
        card.classList.remove('selected');
    });
    selectedCard.classList.add('selected');
}

// Draw route on map
function drawRouteOnMap(routePath) {
    clearRouteFromMap();
    
    const latLngs = routePath.map(borough => boroughCoordinates[borough]);
    const routeLine = L.polyline(latLngs, {
        color: '#3498db',
        weight: 5,
        opacity: 0.7
    }).addTo(map);
    
    routeLines.push(routeLine);
    
    for (let i = 1; i < routePath.length - 1; i++) {
        const borough = routePath[i];
        const marker = L.marker(boroughCoordinates[borough], {
            icon: L.divIcon({
                className: 'waypoint-marker',
                html: '<div style="background-color: #3498db; width: 15px; height: 15px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>',
                iconSize: [15, 15],
                iconAnchor: [7.5, 7.5]
            })
        }).addTo(map).bindPopup('Via: ' + formatBoroughName(borough));
        routeMarkers.push(marker);
    }
    
    const bounds = L.latLngBounds(latLngs);
    map.fitBounds(bounds, { padding: [20, 20] });
}

// Update route details panel
function updateRouteDetailsPanel(route) {
    document.getElementById('selected-route-name').textContent = 
        route.isCheapest ? 'Cheapest Route' : 'Selected Route';
    document.getElementById('selected-cost').textContent = `£${route.cost}`;
    document.getElementById('selected-distance').textContent = `${route.distance} km`;
    document.getElementById('selected-duration').textContent = `${route.time} min`;
    document.getElementById('route-details-panel').style.display = 'block';
}

// Clear routes from map
function clearMapRoutes() {
    clearRouteFromMap();
}

// Clear route from map
function clearRouteFromMap() {
    routeLines.forEach(line => {
        if (line && map.hasLayer(line)) {
            map.removeLayer(line);
        }
    });
    routeLines = [];
    
    routeMarkers.forEach(marker => {
        if (marker && map.hasLayer(marker)) {
            map.removeLayer(marker);
        }
    });
    routeMarkers = [];
}

console.log('Route.js loaded successfully!');