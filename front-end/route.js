// London borough coordinates
const boroughCoordinates = {
    'southwark': [51.498, -0.098],
    'westminster': [51.497, -0.137],
    'camden': [51.529, -0.126],
    'cityoflond': [51.515, -0.092],
    'towerhamlets': [51.520, -0.029],
    'lambeth': [51.495, -0.116],
    'hackney': [51.545, -0.055],
    'islington': [51.536, -0.103]
};

// Route connections with costs (transport network)
const transportNetwork = {
    'southwark': {
        'cityoflond': { cost: 3, distance: 2, time: 10 },
        'westminster': { cost: 4, distance: 3, time: 15 },
        'lambeth': { cost: 2, distance: 1, time: 5 }
    },
    'westminster': {
        'southwark': { cost: 4, distance: 3, time: 15 },
        'camden': { cost: 5, distance: 5, time: 25 },
        'cityoflond': { cost: 4, distance: 3, time: 15 },
        'lambeth': { cost: 3, distance: 2, time: 10 }
    },
    'cityoflond': {
        'southwark': { cost: 3, distance: 2, time: 10 },
        'westminster': { cost: 4, distance: 3, time: 15 },
        'camden': { cost: 4, distance: 4, time: 20 },
        'towerhamlets': { cost: 2, distance: 2, time: 8 },
        'islington': { cost: 3, distance: 3, time: 12 }
    },
    'camden': {
        'cityoflond': { cost: 4, distance: 4, time: 20 },
        'westminster': { cost: 5, distance: 5, time: 25 },
        'islington': { cost: 2, distance: 2, time: 8 },
        'hackney': { cost: 3, distance: 3, time: 12 }
    },
    'towerhamlets': {
        'cityoflond': { cost: 2, distance: 2, time: 8 },
        'hackney': { cost: 2, distance: 2, time: 10 }
    },
    'lambeth': {
        'southwark': { cost: 2, distance: 1, time: 5 },
        'westminster': { cost: 3, distance: 2, time: 10 }
    },
    'hackney': {
        'towerhamlets': { cost: 2, distance: 2, time: 10 },
        'camden': { cost: 3, distance: 3, time: 12 },
        'islington': { cost: 2, distance: 2, time: 8 }
    },
    'islington': {
        'cityoflond': { cost: 3, distance: 3, time: 12 },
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
    document.getElementById('routesfinder').addEventListener('click', findCheapestRoutes);
}

// Main function to find routes
function findCheapestRoutes() {
    const start = document.getElementById('startpoint').value;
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
        
        
        if (current.path.length >= maxDepth) {
            continue;
        }
        
        
        if (transportNetwork[lastNode]) {
            for (const neighbor in transportNetwork[lastNode]) {
               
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
    
    
    alternatives.sort((a, b) => a.cost - b.cost);
    
    return alternatives.slice(0, maxRoutes);
}




console.log('Route.js with automatic routing loaded successfully!');