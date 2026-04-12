const map = L.map('map', { attributionControl: false }).setView([22.5, 78.9], 5);
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(map);
let markerLayer = L.layerGroup().addTo(map);

const API_CENTERS = [
    { lat: 10.0, lon: 78.0 },   // South India  (TN, Kerala, Karnataka)
    { lat: 17.5, lon: 73.5 },   // West-Central (Maharashtra, Goa, Gujarat coast)
    { lat: 17.5, lon: 83.0 },   // East-Central (AP, Telangana, Odisha)
    { lat: 26.0, lon: 75.0 },   // North-West   (Rajasthan, Delhi, Punjab)
    { lat: 26.0, lon: 84.0 },   // North-East   (UP, Bihar, Jharkhand, WB)
    { lat: 33.0, lon: 76.0 },   // Far North    (J&K, Himachal, Ladakh)
    { lat: 26.0, lon: 92.0 },   // Northeast    (Assam, Meghalaya, Nagaland)
];
const API_RADIUS_NM = 250;

async function getFlights() {
    const PROXY = "https://api.allorigins.win/raw?url=";
    const all = [];
    for (const c of API_CENTERS) {
        try {
            const r = await fetch(PROXY + encodeURIComponent(`https://api.adsb.lol/v2/lat/${c.lat}/lon/${c.lon}/dist/${API_RADIUS_NM}`));
            const d = await r.json();
            if (d.ac) all.push(...d.ac);
        } catch (e) { }
        await new Promise(r => setTimeout(r, 300));
    }
    const seen = new Set();
    return all.filter(f => f.hex && !seen.has(f.hex) && seen.add(f.hex));
}

let allFlights = [];

function isRisky(f) {
    return (f.alt_baro != null && f.alt_baro < 3000) || (f.gs != null && f.gs > 500) || ['7700', '7600', '7500'].includes(f.squawk);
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