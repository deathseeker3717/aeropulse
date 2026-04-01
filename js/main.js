const map = L.map('map').setView([22.5,78.9],5);
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(map);
let markerLayer = L.layerGroup().addTo(map);

const API_CENTERS = [
    {lat:22.5,lon:78.9}
];
const API_RADIUS_NM = 250;

async function getFlights() {
    const PROXY = "https://api.allorigins.win/raw?url=";
    const URL = `https://api.adsb.lol/v2/lat/${API_CENTERS[0].lat}/lon/${API_CENTERS[0].lon}/dist/${API_RADIUS_NM}`;
    try{
        const response = await fetch(PROXY + encodeURIComponent(URL));
        const data = await response.json();
        console.log(data.ac);
        return data.ac || [];
    }catch(error){
        console.log(error);
        return [];
    }
}

function addMarkers(flights){
    markerLayer.clearLayers();
    flights.forEach(f => {
        if (f.lat == null || f.lon == null) return;
        L.circleMarker([f.lat,f.lon],{
                radius: 5,
                color: "#3fb950",
                fillColor: "#3fb950",
                fillOpacity: 0.85,
                weight: 1.5       
        }).addTo(markerLayer);
    });
}

async function updateFlights(){
    try{
        const rawFlights = await getFlights();
        addMarkers(rawFlights);
    }catch(error){
        console.error("Failed to update flights:",error);
    }
}

updateFlights();
setInterval(updateFlights,30000);