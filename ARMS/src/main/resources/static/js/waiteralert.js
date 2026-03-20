const container = document.getElementById("alerts");
const sound = document.getElementById("ding");
const ENDPOINT = "/alerts";

let previousAlertIds = new Set();
let alertCache = [];

// format waiting time
function getWaitTime(time) {
    const seconds = Math.floor((Date.now() - new Date(time)) / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
}

// extract table id from link
async function getTableId(alert) {
    try{
        if (alert._links?.table?.href) {
            const res = await fetch(alert._links.table.href);
            if (res.ok) {
                const data = await res.json();
                const href = data._links?.self?.href;
                if (href) {
                    return href.split("/").pop();
                }
            }
        }
    } catch(e) {
        console.log("Table fetch failed");
    }
    return "Unknown";
}

// mark alert as resolved in database
// now, after 5 minutes of the alert being marked as resolved, the alert will be deleted from the database to stop the alerts from clogging the database.
async function markResolved(alert) {
    try {
        const res = await fetch(alert._links.self.href, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                resolved: true
            })
        });
        
        if (res.ok) {
            loadAlerts();
        }
        
    } catch(e) {
        console.error("Error resolving alert", e);
    }
}

// confirm with the user if they did want to delete the alert.
function confirmResolve(button, index){

    if(button.dataset.confirm === "true"){
        // second click = mark resolved
        markResolved(alertCache[index]);
        return;
    }

    // first click = ask for confirmation
    button.dataset.confirm = "true";
    button.innerText = "Confirm Resolved";
    button.style.backgroundColor = "red";

    // auto reset after 5 seconds
    setTimeout(() => {
        button.dataset.confirm = "false";
        button.innerText = "Resolved?";
        button.style.backgroundColor = "";
    }, 5000);
}

function removeOtherAlerts(alerts, data, userId) {
    alerts.forEach((alert, index) => {
        if (alert.waiterId != userId) {
            delete alerts[index];
        }
        console.log(alert);
    })
    return alerts;
}

async function loadAlerts() {

    const response = await fetch(ENDPOINT);
    const data = await response.json();

    const savedUserString = localStorage.getItem("current_user");
    let user;
    
    let alerts = Array.isArray(data) ? data : data._embedded?.alerts || [];
    
    // TEMP: create IDs based on time
    const currentIds = new Set(alerts.map(a => a.time));

    // play sound when new alert appears
    if (alerts.length > previousAlertIds.size) {
        sound.currentTime = 0;
        sound.play();
    }

    if (JSON.stringify([...currentIds]) === JSON.stringify([...previousAlertIds])) {
        return;
    }

    previousAlertIds = currentIds;

    if (savedUserString) {
        user = JSON.parse(savedUserString);
        if (user.permissions == "WAITER") {
            removeOtherAlerts(alerts, data, user.id);
        } else if (user.permissions == "MANAGER" || user.permissions == "ADMIN"){ 
            alerts = alerts;
        } else {
            window.location.href = "index.html";
        }
    } else {
        window.location.href = "index.html";
    }
    
    // sort oldest first
    alerts.sort((a, b) => new Date(a.time) - new Date(b.time));
    
    alertCache = alerts;

    // fetch table IDs in parallel
    const tableIds = await Promise.all(alerts.map(getTableId));
    
    const aEmergency = "Emergency";
    const aOrder = "Order";
    const aCall = "Call Waiter";
    
    // build UI once
    let html = "";
    
    alerts.forEach((alert, index) => {

        const waitTime = getWaitTime(alert.time);
        
        const isLate = (Date.now() - new Date(alert.time)) > 120000;
        
        const isResolved = alert.resolved;
        
        currentType = alert.type;
        if (alert.type == "EMERGENCY"){
            currentType = aEmergency;
        } else if (alert.type == "ORDER"){
            currentType = aOrder;
        } else if (alert.type == "CALL_WAITER"){
            currentType = aCall;
        } else {
            currentType = alert.type;   
        }
        
        const time = new Date(alert.time);

        const formattedTime = time.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        html += `
        <div class="alertBox ${isLate ? "late" : ""}">
            
            <h1>Table ${tableIds[index]}</h1>

            <h3>Alert type: ${currentType}</h2>

            <p>Status: ${alert.status}</p>
            <p>Time of creation: ${formattedTime}</p>
            <p class="waitTime">Time elapsed: ${waitTime}</p>

            <button onclick="confirmResolve(this, ${index})">
                Resovled?
            </button>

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
            waitEl.innerText = "Time elapsed: " + waitTime;
        }

    });
}, 1000);

loadAlerts();