// get three transport buttons
let walkbutton = document.querySelectorAll("input[name='transport']")[0];
let busbutton = document.querySelectorAll("input[name='transport']")[1];
let trainbutton = document.querySelectorAll("input[name='transport']")[2];
// where i show the transport text
let transporttext = document.querySelector(".transporttext");
// speeds to work out route time
const speeds = {
    walking: 5,
    bus: 20,
    train : 60
};
 // when the user picks walking 
walkbutton.onclick = function (){
    transporttext.innerText = "Transport : Walking";
     busbutton.checked = false;
     trainbutton.checked = false;
    }
 // bus when selected
busbutton.onclick = function (){
     transporttext.innerText = "Transport : Bus";
     walkbutton.checked = false;
     trainbutton.checked = false;
}

trainbutton.onclick = function (){
   transporttext.innerText = "Transport : Train";
     walkbutton.checked = false;
     busbutton.checked = false;
}
 // actual time
let timeText = document.querySelector(".time");
let startButton = document.querySelector(".buttonroute"); // button to start route

startButton.onclick = function () { // when user clicks start route
    let now = new Date(); // shows the actual time 
    let hours = now.getHours();
    let minutes = now.getMinutes();

    if(minutes < 10){
        minutes = "0" + minutes;
    }

    timeText.innerText = "Time: " + hours + ":" + minutes; // showss the actual time

    if(!walkbutton.checked && !busbutton.checked && !trainbutton.checked){
    alert("Please select a transport method before starting the route.") // tells the user to pick a transport route if they did not select in the beginning 
    }
}

let map = L.map('map').setView([51.505, -0.09], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

let marker1 = L.marker([51.505, -0.09]).addTo(map);
marker1.bindPopup('<b>London</b><br>Capital city of England.');
// list of borough names with all the coordinates to zoom into them as soon as they are selected from the dropdown
const boroughLocations = {
"Camden": [51.5417, -0.1399],
"Greenwich": [51.4821, -0.0052],
"Hackney": [51.5450, -0.0550],
 "Hammersmith and Fulham": [51.4927, -0.2339],
 "Islington": [51.5380, -0.1022],
"Kensington and Chelsea": [51.4975, -0.1877],
"Lambeth": [51.4576, -0.1233],
"Lewisham": [51.4613, -0.0117],
 "Southwark": [51.5035, -0.0865],
"Tower Hamlets": [51.5156, -0.0431],
"Wandsworth": [51.4570, -0.1810],
 "Westminister": [51.4975, -0.1370],
 "City of London": [51.5155, -0.0922],
 "Barking and Dagenham": [51.5363, -0.1460],
"Barnet": [51.6251, -0.1755],
  "Bexley": [51.4543, -0.1477],
 "Brent": [51.5588, -0.1509],
 "Bromley": [51.4055, -0.0167],
  "Croyden": [51.3726, -0.1090], 
  "Ealing": [51.5136, -0.3070],
  "Enfield": [51.6623, -0.0780],
  "Haringey": [51.5908, -0.1090],
  "Harrow": [51.5788, -0.3377],  
  "Havering": [51.5742, -0.1837],
  "Hillingdon": [51.5441, -0.4760],
  "Hounslow": [51.4690, -0.3660],
  "Kingston Upon Thames": [51.4123, -0.3008],
   "Merton": [51.4098, -0.1996], 
  "Newham": [51.5203, -0.0344],
   "Redbridge": [51.5761, -0.0810],
  "Richmond upon Thames": [51.4490, -0.3260],
  "Sutton": [51.3618, -0.1945],
  "Waltham Forest": [51.5900, -0.0210],          
                  
}
// map zooms in to borough when selected
const boroughSelect = document.getElementById("boroughSelect");

boroughSelect.addEventListener("change", function () {
    const borough = boroughSelect.value;
    if(borough && boroughLocations[borough]){
        map.setView(boroughLocations[borough], 15); // sets the map to the borough
    }

});
// variables to store start, end and line between them
let startMarker = null;
let endMarker = null;
let routeLine = null;

map.on("click", function (e){ // runs when the user clicks on the map
    if(!startMarker){
        startMarker = L.marker(e.latlng).addTo(map).bindPopup("Start").openPopup();
        return; // when the user clicks the first time it places the start marker
    }

     if(!endMarker) { // this places the end marker and draws the line
        endMarker = L.marker(e.latlng).addTo(map).bindPopup("End").openPopup();
        routeLine = L.polyline(
            [startMarker.getLatLng(), endMarker.getLatLng()], // draw the route line between the start and end point
            {color: "blue", weight: 4}
        ).addTo(map);

        return;
     }

    map.removeLayer(startMarker); // if the user clicks again the route lines restart
    map.removeLayer(endMarker);
    if (routeLine) map.removeLayer(routeLine);

    startMarker = L.marker(e.latlng).addTo(map).bindPopup("Start").openPopup(); // new start marker once clicked again
    endMarker = null;
    routeLine = null;
});

let buttonroute = document.querySelector(".buttonroute"); // button for starting route

buttonroute.addEventListener("click", function (){ // when button clicked  it checks to see if start point and end point markers exist
    if(!startMarker || !endMarker){
        alert("Pick a start route and end route first");
        return;

    }
    alert("Route started");

    updateTraffic(); // update foot traffic text when route begins
    
let startPos = startMarker.getLatLng(); // get the positions for both start mark and end mark
let endPos = endMarker.getLatLng();

let meters = map.distance(startPos, endPos);

let km = (meters / 1000).toFixed(2); // change meters to km and round it up to 2 decimal places

document.querySelector(".distancetext").innerText = 
"Distance :" + km + "km"; // show the distance on the page

let selectedTransport = document.querySelector('input[name="transport"]:checked'); // to see which transport mode was selected

if(!selectedTransport){
    alert("Choose walking, bus or train");
    return;
}

let type = selectedTransport.value; // gets thr value for the transport

let speeds = { // speeds for transport
    walking : 5,
    bus : 20,
    train : 60 
} 

let speed = speeds[type];

let hours = km / speed; // picks speed for transport distance / speed which then is converted into minutes
let minutes = Math.round(hours * 60);

document.querySelector(".timetext").innerText = // shows time in minutes
"Time: " + minutes + " minutes";


});
// shows all accessibility boxes 
let access1 = document.querySelectorAll(".accessbox")[0];
let access2= document.querySelectorAll(".accessbox")[1];
let access3 = document.querySelectorAll(".accessbox")[2];
let access4 = document.querySelectorAll(".accessbox")[3];
 // shows all barrier boxes
let barrier1 = document.querySelectorAll(".barrier")[0];
let barrier2 = document.querySelectorAll(".barrier")[1];
let barrier3 = document.querySelectorAll(".barrier")[2];

let accessText = document.querySelector(".accesstext"); // shows the final score

function updateAccess(){ // works out final accessibility score on what is ticked
    let score = 0;

    if(access1.checked) score++; // each point for each accessibility
    if(access2.checked) score++;
    if(access3.checked) score++;
    if(access4.checked) score++;

    if(barrier1.checked) score--; // take away points for barriers
    if(barrier2.checked) score--;
    if(barrier3.checked) score--;

    if(score < 0) score = 0; // calculation so it does not go below 0

    accessText.innerText = "Accessibility: " + score + "/4"; // final score shown on page
}

access1.onchange = updateAccess;
access2.onchange = updateAccess;
access3.onchange = updateAccess;
access4.onchange = updateAccess;

barrier1.onchange = updateAccess;
barrier2.onchange = updateAccess;
barrier3.onchange = updateAccess;


let trafficText = document.querySelector(".traffictext");

function updateTraffic(){ // works out how busy the area is based on time
    let now = new Date(); // date
    let hour = now.getHours(); // hour
    let traffic = "Low"; // traffic level

    if(hour >= 7 && hour<= 9){
        traffic = "High"
    }
    else if (hour >= 16 && hour <= 19){
        traffic = "High"
    }

    else if (hour >= 12 && hour <= 14){
        traffic = "Low"
    }

    trafficText.innerText = "Foot Traffic: " + traffic; // shows final traffic result.
}