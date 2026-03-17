const container = document.getElementById("alerts");
const sound = document.getElementById("ding");
const ENDPOINT = "/alerts";
let lastCount = 0;

async function loadAlerts(){

    const response = await fetch(ENDPOINT);
    const data = await response.json();

    // handle both possible structures
    const alerts = Array.isArray(data) ? data : data._embedded?.alerts || [];
    
    console.log(alerts);

    container.innerHTML = "";

    for (const alert of alerts){

        let tableId = "Unknown";

        if (alert._links?.table?.href){
            try{
                const tableRes = await fetch(alert._links.table.href);
                const tableData = await tableRes.json();
                tableId = tableData.id ?? tableData.tableId ?? "Unknown";
            }catch(e){
                console.error("Table fetch failed", e);
            }
        }

        container.innerHTML += `
        <div class="alertBox">
            <h2>Table ${tableId}</h2>

            <p><b>Type:</b> ${alert.type}</p>
            <p><b>Status:</b> ${alert.status}</p>
            <p><b>Time:</b> ${new Date(alert.time).toLocaleTimeString()}</p>

            <button>Deliver</button>
        </div>
        `;
    }
}

setInterval(loadAlerts, 1000);
loadAlerts();