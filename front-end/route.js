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

