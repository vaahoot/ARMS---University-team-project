const container = document.getElementById("alerts");
const sound = document.getElementById("ding");
const ENDPOINT = "/alerts";

let previousAlertIds = new Set();
let alertCache = [];

// format waiting time
function getWaitTime(time){
    const seconds = Math.floor((Date.now() - new Date(time)) / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
}

// extract table id from link
async function getTableId(alert){
    try{
        if(alert._links?.table?.href){
            const res = await fetch(alert._links.table.href);
            if(res.ok){
                const data = await res.json();
                const href = data._links?.self?.href;
                if(href){
                    return href.split("/").pop();
                }
            }
        }
    }catch(e){
        console.log("Table fetch failed");
    }
    return "Unknown";
}

async function loadAlerts(){

    const response = await fetch(ENDPOINT);
    const data = await response.json();

    const alerts = Array.isArray(data) ? data : data._embedded?.alerts || [];

    // TEMP: create IDs based on time
    const currentIds = new Set(alerts.map(a => a.time));

    // play sound when new alert appears
    if(alerts.length > previousAlertIds.size){
        sound.currentTime = 0;
        sound.play();
    }

    if(JSON.stringify([...currentIds]) === JSON.stringify([...previousAlertIds])){
        return;
    }

    previousAlertIds = currentIds;

    // sort oldest first
    alerts.sort((a, b) => new Date(a.time) - new Date(b.time));
    
    alertCache = alerts;

    // fetch table IDs in parallel
    const tableIds = await Promise.all(alerts.map(getTableId));

    // build UI once
    let html = "";

    alerts.forEach((alert, index) => {

        const waitTime = getWaitTime(alert.time);

        const isLate = (Date.now() - new Date(alert.time)) > 120000;

        html += `
        <div class="alertBox ${isLate ? "late" : ""}">
            
            <h1>Table ${tableIds[index]}</h1>

            <h2>${alert.type.replace("_", " ")}</h2>

            <p>Status: ${alert.status}</p>
            <p class="waitTime">Waiting: ${waitTime}</p>

            <button>Deliver</button>

        </div>
        `;
    });

    container.innerHTML = html;
}

setInterval(() => {

    document.querySelectorAll(".alertBox").forEach((box, i) => {

        const alert = alertCache[i];
        if (!alert) return;

        const waitTime = getWaitTime(alert.time);

        const waitEl = box.querySelector(".waitTime");

        if (waitEl) {
            waitEl.innerText = "Waiting: " + waitTime;
        }

    });

}, 1000);

loadAlerts();