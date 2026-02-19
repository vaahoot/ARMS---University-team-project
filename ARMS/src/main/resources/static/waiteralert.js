const container = document.getElementById("alerts");
const sound = document.getElementById("ding");
let lastCount = 0;


if(!localStorage.getItem("alerts")){
  const testAlerts = [
    { table: 1, order: 101, delivered: false },
    { table: 2, order: 102, delivered: false }
  ];
  localStorage.setItem("alerts", JSON.stringify(testAlerts));
}


function loadAlerts(){
  const alerts = JSON.parse(localStorage.getItem("alerts")) || [];

  if(alerts.length > lastCount){
    sound.currentTime = 0;
    sound.play();
  }
  lastCount = alerts.length;

  container.innerHTML = ""; 

  alerts.forEach((alert, index) => {
    container.innerHTML += `
      <div class="alertBox ${alert.delivered ? "delivered" : ""}">
        <h2>Table ${alert.table}</h2>
        <p>
          Order #${alert.order} - 
          <span class="status">${alert.delivered ? "Delivered" : "Ready"}</span>
          ${alert.delivered ? '<i class="fa fa-check tick"></i>' : ''}
        </p>
        ${!alert.delivered ? `<button onclick="deliver(${index})">Deliver</button>` : ''}
      </div>
    `;
  });
}


function deliver(i){
  const alerts = JSON.parse(localStorage.getItem("alerts")) || [];
  alerts[i].delivered = true;               
  localStorage.setItem("alerts", JSON.stringify(alerts)); 
  loadAlerts();                            
}


setInterval(loadAlerts, 1000);
loadAlerts();
