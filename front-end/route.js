// London borough coordinates
const boroughCoordinates = {
    'southwark': [51.498, -0.098],
    'westminster': [51.497, -0.137],
    'camden': [51.529, -0.126],
    'city-of-london': [51.515, -0.092],
    'tower-hamlets': [51.520, -0.029],
    'lambeth': [51.495, -0.116],
    'hackney': [51.545, -0.055],
    'islington': [51.536, -0.103]
};

// Route connections with costs (transport network)
const transportNetwork = {
    'southwark': {
        'city-of-london': { cost: 3, distance: 2, time: 10 },
        'westminster': { cost: 4, distance: 3, time: 15 },
        'lambeth': { cost: 2, distance: 1, time: 5 }
    },
    'westminster': {
        'southwark': { cost: 4, distance: 3, time: 15 },
        'camden': { cost: 5, distance: 5, time: 25 },
        'city-of-london': { cost: 4, distance: 3, time: 15 },
        'lambeth': { cost: 3, distance: 2, time: 10 }
    },
    'city-of-london': {
        'southwark': { cost: 3, distance: 2, time: 10 },
        'westminster': { cost: 4, distance: 3, time: 15 },
        'camden': { cost: 4, distance: 4, time: 20 },
        'tower-hamlets': { cost: 2, distance: 2, time: 8 },
        'islington': { cost: 3, distance: 3, time: 12 }
    },
    'camden': {
        'city-of-london': { cost: 4, distance: 4, time: 20 },
        'westminster': { cost: 5, distance: 5, time: 25 },
        'islington': { cost: 2, distance: 2, time: 8 },
        'hackney': { cost: 3, distance: 3, time: 12 }
    },
    'tower-hamlets': {
        'city-of-london': { cost: 2, distance: 2, time: 8 },
        'hackney': { cost: 2, distance: 2, time: 10 }
    },
    'lambeth': {
        'southwark': { cost: 2, distance: 1, time: 5 },
        'westminster': { cost: 3, distance: 2, time: 10 }
    },
    'hackney': {
        'tower-hamlets': { cost: 2, distance: 2, time: 10 },
        'camden': { cost: 3, distance: 3, time: 12 },
        'islington': { cost: 2, distance: 2, time: 8 }
    },
    'islington': {
        'city-of-london': { cost: 3, distance: 3, time: 12 },
        'camden': { cost: 2, distance: 2, time: 8 },
        'hackney': { cost: 2, distance: 2, time: 8 }
    }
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
        const routes = calculateAllRoutes(start, destination);
        displayRoutes(routes);
        showLoading(false);
    }, 800);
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

// Calculate ALL possible routes automatically using BFS/DFS
function calculateAllRoutes(start, destination) {
    const routes = [];
    const maxRoutes = 6; // Maximum number of routes to find
    const maxStops = 5; // Maximum stops in a route
    
    // Find cheapest route using Dijkstra's algorithm
    const cheapestRoute = findCheapestRoute(start, destination);
    if (cheapestRoute) {
        routes.push({
            ...cheapestRoute,
            isCheapest: true,
            description: 'Cheapest route'
        });
    }
    
    // Find alternative routes (up to maxRoutes-1 alternatives)
    const alternatives = findAlternativeRoutes(start, destination, cheapestRoute ? cheapestRoute.path : [], maxRoutes - 1, maxStops);
    
    // Add alternatives to routes
    alternatives.forEach((route, index) => {
        routes.push({
            ...route,
            isCheapest: false,
            description: `Alternative route ${index + 1}`
        });
    });
    
    // Sort routes by cost (cheapest first)
    routes.sort((a, b) => a.cost - b.cost);
    
    return routes;
}

// Dijkstra's algorithm to find the cheapest route
function findCheapestRoute(start, destination) {
    const distances = {};
    const previous = {};
    const nodes = new Set();
    const visited = new Set();
    
    // Initialize distances
    for (const borough in boroughCoordinates) {
        distances[borough] = Infinity;
        previous[borough] = null;
        nodes.add(borough);
    }
    distances[start] = 0;
    
    while (nodes.size > 0) {
        // Find unvisited node with smallest distance
        let current = null;
        let smallestDistance = Infinity;
        
        for (const node of nodes) {
            if (distances[node] < smallestDistance) {
                smallestDistance = distances[node];
                current = node;
            }
        }
        
        if (current === destination || current === null) {
            break;
        }
        
        nodes.delete(current);
        visited.add(current);
        
        // Update distances to neighbors
        if (transportNetwork[current]) {
            for (const neighbor in transportNetwork[current]) {
                if (!visited.has(neighbor)) {
                    const alt = distances[current] + transportNetwork[current][neighbor].cost;
                    if (alt < distances[neighbor]) {
                        distances[neighbor] = alt;
                        previous[neighbor] = current;
                    }
                }
            }
        }
    }
    
    // Build the path
    const path = [];
    let current = destination;
    
    while (current !== null) {
        path.unshift(current);
        current = previous[current];
    }
    
    if (path.length < 2) {
        return null; // No path found
    }
    
    // Calculate total cost, distance, and time
    let totalCost = 0;
    let totalDistance = 0;
    let totalTime = 0;
    
    for (let i = 0; i < path.length - 1; i++) {
        const from = path[i];
        const to = path[i + 1];
        if (transportNetwork[from] && transportNetwork[from][to]) {
            totalCost += transportNetwork[from][to].cost;
            totalDistance += transportNetwork[from][to].distance;
            totalTime += transportNetwork[from][to].time;
        }
    }
    
    return {
        path: path,
        cost: totalCost,
        distance: totalDistance,
        time: totalTime
    };
}

// Find alternative routes using BFS with limited depth
function findAlternativeRoutes(start, destination, avoidPath, maxRoutes, maxDepth) {
    const alternatives = [];
    const queue = [{ path: [start], cost: 0, distance: 0, time: 0 }];
    const visited = new Set();
    
    visited.add(start);
    
    while (queue.length > 0 && alternatives.length < maxRoutes) {
        const current = queue.shift();
        const lastNode = current.path[current.path.length - 1];
        
        // If we reached destination and it's different from cheapest route
        if (lastNode === destination && current.path.length > 0) {
            // Check if this path is different from the one we want to avoid
            if (!arePathsEqual(current.path, avoidPath)) {
                alternatives.push({
                    path: [...current.path],
                    cost: current.cost,
                    distance: current.distance,
                    time: current.time
                });
            }
            continue;
        }
        
        // Don't go too deep
        if (current.path.length >= maxDepth) {
            continue;
        }
        
        // Explore neighbors
        if (transportNetwork[lastNode]) {
            for (const neighbor in transportNetwork[lastNode]) {
                // Don't revisit nodes (avoid cycles)
                if (!current.path.includes(neighbor)) {
                    const newCost = current.cost + transportNetwork[lastNode][neighbor].cost;
                    const newDistance = current.distance + transportNetwork[lastNode][neighbor].distance;
                    const newTime = current.time + transportNetwork[lastNode][neighbor].time;
                    
                    queue.push({
                        path: [...current.path, neighbor],
                        cost: newCost,
                        distance: newDistance,
                        time: newTime
                    });
                }
            }
        }
    }
    
    // Sort alternatives by cost
    alternatives.sort((a, b) => a.cost - b.cost);
    
    return alternatives.slice(0, maxRoutes);
}

// Check if two paths are equal
function arePathsEqual(path1, path2) {
    if (path1.length !== path2.length) return false;
    for (let i = 0; i < path1.length; i++) {
        if (path1[i] !== path2[i]) return false;
    }
    return true;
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
    const selectedCard = document.querySelector(`.route-card[data-index="${index}"]`);
    if (selectedCard) {
        highlightRouteCard(selectedCard);
        drawRouteOnMap(route.path);
        updateRouteDetailsPanel(route, index);
    }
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
                html: '<div style="background-color:#3498db; width: 15px; height: 15px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>',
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
function updateRouteDetailsPanel(route, index) {
    document.getElementById('selected-route-name').textContent = 
        route.isCheapest ? 'Cheapest Route' : `Option ${index + 1}`;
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

console.log('Route.js with automatic routing loaded successfully!');