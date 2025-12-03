// London borough coordinates
const boroughCoordinates = {
    'southwark': [51.498, -0.098],
     'westminster': [51.497, -0.137],     // [lat, lng] for each londo borough
    'camden': [51.529, -0.126],
     'cityoflond': [51.515, -0.092],
    'towerhamlets': [51.520, -0.029],
     'lambeth': [51.495, -0.116],
    'hackney': [51.545, -0.055], 
    'islington': [51.536, -0.103]
};

// Transport network graph
const transportNetwork = { // grpha representation of londons transport network
    'southwark': {'cityoflond': {c:3,d:2,t:10}, 'westminster': {c:4,d:3,t:15}, 'lambeth': {c:2,d:1,t:5}},
    'westminster': {'southwark': {c:4,d:3,t:15}, 'camden': {c:5,d:5,t:25}, 'cityoflond': {c:4,d:3,t:15}, 'lambeth': {c:3,d:2,t:10}},
    'cityoflond': {'southwark': {c:3,d:2,t:10}, 'westminster': {c:4,d:3,t:15}, 'camden': {c:4,d:4,t:20}, 'towerhamlets': {c:2,d:2,t:8}, 'islington': {c:3,d:3,t:12}},
    'camden': {'cityoflond': {c:4,d:4,t:20}, 'westminster': {c:5,d:5,t:25}, 'islington': {c:2,d:2,t:8}, 'hackney': {c:3,d:3,t:12}},
    'towerhamlets': {'cityoflond': {c:2,d:2,t:8}, 'hackney': {c:2,d:2,t:10}},
    'lambeth': {'southwark': {c:2,d:1,t:5}, 'westminster': {c:3,d:2,t:10}},
    'hackney': {'towerhamlets': {c:2,d:2,t:10}, 'camden': {c:3,d:3,t:12}, 'islington': {c:2,d:2,t:8}},
    'islington': {'cityoflond': {c:3,d:3,t:12}, 'camden': {c:2,d:2,t:8}, 'hackney': {c:2,d:2,t:8}}
};
// global variables for managing map state
let map;  // leaflet map object
let startMarker; // marker for start point
let destMarker; // marker for destination point
let routeLines = []; // array to store drawn route lines
let routeMarkers = [];// array to store waypoint markers

// Initialize
document.addEventListener('DOMContentLoaded', () => { // runs when html doc has finished loading
    map = L.map('map').setView([51.505, -0.09], 12); // init leaflet map cantered on london at zoom lv 12
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map); // add openstreetmap title layer (background map)
    addDefaultMarkers();// add default markers
    document.getElementById('routesfinder').addEventListener('click', findRoutes); // add click event listner to the find routes button.
});

function addDefaultMarkers() { // add default markers to the map on initial load
    createMarker('camden', 'start'); // create green marker at camden
    createMarker('southwark', 'dest');// create red marker at southwark
    map.fitBounds([boroughCoordinates.camden, boroughCoordinates.southwark], {padding:[50,50]});
    // adjust map view to show both markers with padding
}

function createMarker(borough, type) { // create a marker on the map for a given borough
    const colors = {start:'#2ecc71', dest:'#e74c3c', waypoint:'#3498db'}; // colour scheme for different marker type
    const icon = L.divIcon({ // create html icon for the marker
        html: `<div style="background:${colors[type]};width:${type==='waypoint'?15:20}px;height:${type==='waypoint'?15:20}px;border-radius:50%;border:2px solid white;box-shadow:0 2px 5px rgba(0,0,0,0.3)"></div>`,
        iconSize: [type==='waypoint'?15:20, type==='waypoint'?15:20], // set icon size
        iconAnchor: [type==='waypoint'?7.5:10, type==='waypoint'?7.5:10] // set icon anchor point
    });
    
    const marker = L.marker(boroughCoordinates[borough], {icon}).addTo(map) // create marker at borough coordinates with coustm icon
        .bindPopup(`${type==='start'?'Start':type==='dest'?'Destination':'Via'}: ${formatName(borough)}`); // add popup with marker info
    
        // store start and destination markers in global variables
    if (type === 'start') startMarker = marker;
    if (type === 'dest') destMarker = marker;
    return marker;
}

function findRoutes() { // main function triggered when user press "find routes"
    const start = document.getElementById('startpoint').value; // get selected start and end destination from dropdown
    const dest = document.getElementById('destination').value;
    
    if (start === dest) return alert('Select different points'); // variable that start and destination are differnt
    
    showLoading(true); // show loading indicator
    clearMap(); // clear any existing routes from map
    updateMarkers(start, dest); // update start and destination markers on map
    
    setTimeout(() => { // simulate loading delay
        const routes = calculateRoutes(start, dest); // calculate possible routes
        displayRoutes(routes); // display routes in sidebar
        showLoading(false); // hide loading indicator
    }, 500); // 500ms delay to simulate processing time
}

function updateMarkers(start, dest) { // update start and destination markers on map
    if (startMarker) map.removeLayer(startMarker);// remove existing markers
    if (destMarker) map.removeLayer(destMarker); 
    createMarker(start, 'start');// create new markers
    createMarker(dest, 'dest');
    map.fitBounds([boroughCoordinates[start], boroughCoordinates[dest]], {padding:[50,50]}); // adjust map view to show both markers
}

function calculateRoutes(start, dest) { // main routing function that coordinates different alogrithms
    const routes = [];
    const cheapest = dijkstra(start, dest); // find cheapest route using dijkstra's algorithm
    
    if (cheapest) { // adds cheapest route with metadata
        routes.push({...cheapest, isCheapest:true, desc:'Cheapest route'});
    }
    
    // Add alternatives
    const alts = bfsAlternatives(start, dest, cheapest?.path || [], 5, 4);// find alternative routes using bfs
    alts.forEach((alt, i) => { // add each alternative route to the results
        routes.push({...alt, isCheapest:false, desc:`Alternative ${i+1}`});
    });
    
    return routes.sort((a,b) => a.cost - b.cost); // return all routes sorted by cost
}
// dijksters algorithm implementation
function dijkstra(start, dest) {
    const dist = {}; // min cost to reach each node
    const prev = {}; // previous node in optimal path
    const nodes = new Set(Object.keys(boroughCoordinates));// unvisited nodes
    
    Object.keys(boroughCoordinates).forEach(b => { dist[b] = Infinity; prev[b] = null; });// initialize and set all distance to infinity and previouse node to null
    dist[start] = 0; // distance to start node is 0
    
    while (nodes.size) { // main loop
        let curr = null, min = Infinity;// find unvisited node with smallest distance
        nodes.forEach(n => { if (dist[n] < min) { min = dist[n]; curr = n; } }); // update min distance and current node
        
        if (curr === dest || !curr) break; // if we reached the destination or no path exist then stop
        nodes.delete(curr); // remove current node from unvisted set
        
        if (transportNetwork[curr]) { // explore neighbours and check if current node has any connections
            Object.keys(transportNetwork[curr]).forEach(n => { // for each neighbours of current node
                const newDist = dist[curr] + transportNetwork[curr][n].c; // calculate new distance = current distance + edge cost
                if (newDist < dist[n]) { dist[n] = newDist; prev[n] = curr; } // update min distance and previouse node
            });
        }
    }
    // reconstruct paths
    const path = [];  // array to store the optimal path
    for (let curr = dest; curr !== null; curr = prev[curr]) path.unshift(curr); // trace back from destination to start, using prev[] array
    // add to beginning of array (reverse order) for path.unshift
    if (path.length < 2) return null;  // if path has less than 2 nodes, no valid routes exist
    
    let cost = 0, distance = 0, time = 0; // calculate total cost, distance, and time for the path
    for (let i = 0; i < path.length - 1; i++) { // sum up metrics for each edge in the path
        const conn = transportNetwork[path[i]][path[i+1]];
        cost += conn.c; distance += conn.d; time += conn.t;
    }
    
    return {path, cost, distance, time}; // return complete route info
}

function bfsAlternatives(start, dest, avoidPath, maxRoutes, maxDepth) { // basic alternative implementation
    const alts = []; // array:store found alternatives
    const queue = [{p:[start], c:0, d:0, t:0}]; // bfs queue: each element is a particular path with accumulated metics
    
    while (queue.length && alts.length < maxRoutes) { // continue searching while queue has elements we and we havent found enough routes
        const curr = queue.shift(), last = curr.p[curr.p.length-1]; // get first element from queue and last node is current path
        
        if (last === dest && curr.p.length > 1 && !pathsEqual(curr.p, avoidPath)) { // check if we reached destination and if this path is diff path
            alts.push({path:[...curr.p], ...curr}); // add to alternative
            continue;
        }
        
        if (curr.p.length >= maxDepth || !transportNetwork[last]) continue; // check: stop if path is too long or last node has no connections
        
        Object.keys(transportNetwork[last]).forEach(n => { // explore neighbours of last node
            if (!curr.p.includes(n)) { // avoid cycles by checking if node is already in current path
                const conn = transportNetwork[last][n]; //connection details
                queue.push({ // add new path to queue with updated metrics
                    p:[...curr.p, n], // extend path
                    c: curr.c + conn.c, // add cost
                    d: curr.d + conn.d,// add distance
                    t: curr.t + conn.t // add time
                });
            }
        });
    }
    
    return alts.sort((a,b) => a.c - b.c); // Return alternative routes sorted by cost
}

function pathsEqual(p1, p2) { // utility function to check if two paths are equal
    return p1.length === p2.length && p1.every((v,i) => v === p2[i]); // check length and each element if they matches
}

function displayRoutes(routes) { // display routes in sidebar
    const list = document.getElementById('routeslist');
    list.innerHTML = ''; // clear previous routes
    document.getElementById('routecount').textContent = routes.length; // update route count display
    
    if (!routes.length) { // if no routes found
        list.innerHTML = '<p class="instructions">No routes found</p>';
        return;
    }
    
    routes.forEach((r, i) => { // create a card for each route
        const card = document.createElement('div');
        card.className = `route-card ${r.isCheapest?'cheapest':''}`;// add css classes for styling
      // create card html content
        card.innerHTML = ` 
            <div class="route-title">${r.isCheapest?'Cheapest Route':`Option ${i+1}`}</div>
            <div style="font-size:12px;color:#888;margin-bottom:8px">${r.desc}</div>
            <div class="route-path">${r.path.map(formatName).join(' → ')}</div>
            <div class="route-details">
                <div class="route-detail">${r.time} min</div>
                <div class="route-detail">${r.distance} km</div>
                <div class="route-detail">£${r.cost}</div>
            </div>
        `;
        card.addEventListener('click', () => selectRoute(r, i, card)); // add click event to select this route
        list.appendChild(card); // add card to the routes list
    });
    
    if (routes[0]) selectRoute(routes[0], 0, list.children[0]);// automatically select the first route
}

function selectRoute(route, index, card) { // handle route selection
    document.querySelectorAll('.route-card').forEach(c => c.classList.remove('selected')); // remove 'selected' class from all cards
    if (card) card.classList.add('selected'); // add 'selected' class to clicked card
    
    drawRoute(route.path); // draw the selected route on the map
    
    // update detailed route info panel
    document.getElementById('selectroutename').textContent = 
        route.isCheapest ? 'Cheapest Route' : `Option ${index+1}`;
    document.getElementById('selectcost').textContent = `£${route.cost}`;
    document.getElementById('selectdistance').textContent = `${route.distance} km`;
    document.getElementById('selectduration').textContent = `${route.time} min`;
    document.getElementById('routedetails').style.display = 'block'; // show the route details panel
}

function drawRoute(path) { // draw the selected route on the map
    clearMap(); // clear any previous routes from the map
    
    const latLngs = path.map(b => boroughCoordinates[b]); //convert borough names to coordinates for drawing
    routeLines.push(L.polyline(latLngs, {color:'#3498db',weight:5,opacity:0.7}).addTo(map)); // draw the route as a blue polyline
    
    for (let i = 1; i < path.length - 1; i++) { // add waypoint markers for intermediate boroughs
        routeMarkers.push(createMarker(path[i], 'waypoint'));
    }
    
    map.fitBounds(L.latLngBounds(latLngs), {padding:[20,20]}); // adjust map view to show the entire route
}

function clearMap() { // clear all route visualizations from the map
    routeLines.forEach(l => map.removeLayer(l)); // remove all route lines
    routeMarkers.forEach(m => map.removeLayer(m)); // remove all waypoint markers
    routeLines = []; routeMarkers = []; // clear the arrays
}

function showLoading(show) { // show or hide loading indicator
    document.getElementById('loading').style.display = show ? 'block' : 'none';
}

function formatName(borough) { // formats brorough names for display
    return borough.split('-') // split by hypens 
    .map(w => w[0].toUpperCase() + w.slice(1)) // caplitalize first letter of each word
    .join(' ');// join words with spaces
}