const map = L.map('map',{attributionControl:false}).setView([22.5,78.9],5);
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

let allFlights = [];

function isRisky(f) {
    return (f.alt_baro != null && f.alt_baro < 3000) || (f.gs != null && f.gs > 500) || ['7700','7600','7500'].includes(f.squawk);
}

function addMarkers(flights) {
    markerLayer.clearLayers();
    flights.forEach(f => {
        if (f.lat == null || f.lon == null) return;
        const c = isRisky(f) ? '#f85149' : '#3fb950';
        const callsign = (f.flight || 'N/A').trim();
        const speed = f.gs != null ? Math.round(f.gs) + ' kts' : '—';
        const alt = f.alt_baro != null ? f.alt_baro.toLocaleString() + ' ft' : '—';
        const status = isRisky(f) ? 'Risky' : 'Normal';

        L.circleMarker([f.lat, f.lon], { radius: 5, color: c, fillColor: c, fillOpacity: 0.85, weight: 1.5 })
            .bindTooltip(`
                <b>${callsign}</b><br/>
                ${f.r ? `Reg: ${f.r}<br/>` : ''}
                ${f.t ? `Type: ${f.t}<br/>` : ''}
                Speed: ${speed}<br/>
                Altitude: ${alt}<br/>
                Status: <b style="color:${c}">${status}</b>
            `)
            .addTo(markerLayer);
    });
}

function renderFlights() {
    const q = document.getElementById('search').value.toLowerCase();
    const fil = document.getElementById('filter').value;
    const srt = document.getElementById('sort').value;

    let list = allFlights.filter(f => {
        const name = (f.flight || f.r || '').trim().toLowerCase();
        if (q && !name.includes(q)) return false;
        if (fil === 'risky') return isRisky(f);
        if (fil === 'normal') return !isRisky(f);
        return true;
    });
    if (srt === 'speed') list.sort((a, b) => (b.gs || 0) - (a.gs || 0));
    if (srt === 'altitude') list.sort((a, b) => (b.alt_baro || 0) - (a.alt_baro || 0));
    document.getElementById('flights').innerHTML = list.map(f => {
        const call = (f.flight || f.r || 'N/A').trim();
        return `<div class="card${isRisky(f) ? ' risky' : ''}">
            <strong>${call}</strong><br>
            Alt: ${f.alt_baro != null ? f.alt_baro.toLocaleString() + ' ft' : '—'}<br>
            Speed: ${f.gs != null ? Math.round(f.gs) + ' kts' : '—'}<br>
            Squawk: ${f.squawk || '—'}
        </div>`;
    }).join('') || '<p style="color:#484f58">No flights found.</p>';

    const ratio = allFlights.length ? allFlights.filter(isRisky).length / allFlights.length : 0;
    const level = ratio > 0.15 ? 'risky' : ratio > 0.05 ? 'moderate' : 'normal';
    const label = level[0].toUpperCase() + level.slice(1);
    document.getElementById('sky').textContent = label; document.getElementById('sky').className = level;
    document.getElementById('status').textContent = label; document.getElementById('status').className = level;
}

document.getElementById('search').addEventListener('input', renderFlights);
document.getElementById('filter').addEventListener('change', renderFlights);
document.getElementById('sort').addEventListener('change', renderFlights);

async function updateFlights() {
    try {
        allFlights = await getFlights();
        addMarkers(allFlights);
        renderFlights();
    } catch (error) {
        console.error("Failed to update flights:", error);
    }
}

updateFlights();
setInterval(updateFlights, 30000);