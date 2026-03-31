/* committtttt */

/** refresh interval  */
const REFRESH_MS = 3000;

/** interval for verifying order with backend  */
const VERIFY_MS = 30000;

/** toggle to use test data to check ui is ok */
const USE_TEST_DATA = false;
let orderData = {};
let progress;
let steps;


let currentStep = 0; // stops flicker buggin




document.addEventListener('DOMContentLoaded', async () => {
    progress = document.getElementById('progress');
    steps = document.querySelectorAll('.step');

    await verifyOrder();

    // waiting time update
    setInterval(updateWaitingTimeUI, 1000);

    // re-verify with backend every 30 seconds
    setInterval(verifyOrder, VERIFY_MS);

    // simulate for test 
    if (USE_TEST_DATA) {
        simulateProgress();
    }
});

/**
 * verifies the current order by
 * - reading localStorage
 * - validate against backend
 * - updatingthe UI and order status
 *
 * falls back to invalid order view if verification fails.
 *
 * @returns {Promise<void>}
 */
async function verifyOrder() {

    let storedOrder;

    // test 
    if (USE_TEST_DATA) {
        console.log("Using TEST DATA");

        storedOrder = {
            id: 112,
            customer: { name: "Test User" },
            items: [
                { item: { name: "Burger" } },
                { item: { name: "Wings" } }
            ],
            orderTime: new Date().toISOString(),
            status: "PENDING"
        };

        orderData = storedOrder;
        updateUI();
        return; 
    }

    const local = localStorage.getItem("order");

    if (!local) {
        showInvalidOrder();
        return;
    }

    storedOrder = JSON.parse(local);

    try {
        const res = await fetch(`/orders/${storedOrder.id}`);
        if (!res.ok) throw new Error("Order not found");

        const backendOrder = await res.json();
        if (!backendOrder) throw new Error("No order returned");

        if (backendOrder.isPaid !== storedOrder.isPaid ||
            backendOrder.orderTime !== storedOrder.orderTime) {
          throw new Error("Stored order is invalid");

        }

        console.log("Stored Order:", storedOrder);
        console.log("Backend Order:", backendOrder);

        const statuses = ["PENDING", "SENT", "PREPARING", "READY", "DELIVERED"];

        let currentIndex = statuses.indexOf(storedOrder.status);

        if (backendOrder.status && backendOrder.status !== storedOrder.status) {
            storedOrder.status = backendOrder.status;
        }
        else if (currentIndex < statuses.length - 1) {
            storedOrder.status = statuses[currentIndex + 1];
        }

        localStorage.setItem("order", JSON.stringify(storedOrder));

        orderData = storedOrder;

        updateUI();
    } catch (err) {
        console.error("Verification failed:", err);

        localStorage.removeItem("order");
        showInvalidOrder();
    }
}


/**
 * Updates the UI with
 * order number
 * customer name
 * items list
 * time placed
 * progresss bar state
 */
function updateUI() {

    if (!orderData) return;

    const rawTime = orderData.orderTime || orderData.timePlaced;
    if (!rawTime) return;

    const orderTime = new Date(rawTime);

    const formattedTime = orderTime.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });

    document.getElementById('orderNumber').innerText =
        `Your Order #${orderData.id}`;

    document.getElementById('customerName').innerText =
        `Customer: ${orderData.customer?.name || "Guest"}`;

    let itemsInnerText = "";
    orderData.items.forEach(item => {
      itemsInnerText += "<li>" + item.name + " x " + item.quantity + "</li>";
    });
    document.getElementById('itemsCount').innerHTML = itemsInnerText.slice(0, -2);

    const timePlacedEl = document.getElementById('timePlaced');
    if (!timePlacedEl.dataset.set) {
        timePlacedEl.innerText = `Time Placed: ${formattedTime}`;
        timePlacedEl.dataset.set = "true";
    }

    updateProgressLocked(mapStatus(orderData.status));
    updateWaitingTimeUI();
}
/** interval for verifying order with backend  */
const VERIFY_MS = 30000;

let orderData = null;
let progress;
let steps;
let currentStep = -1;


document.addEventListener('DOMContentLoaded', async () => {
  progress = document.getElementById('progress');
  steps = document.querySelectorAll('.step');

  await verifyOrder();

  // waiting time update every second
  setInterval(updateWaitingTimeUI, 1000);

  // re-check with backend every 30 seconds
  setInterval(verifyOrder, VERIFY_MS);
});

/**
 * Verifies the current order using both localStorage and the backend.
 * It first checks whether a saved order exists locally, then fetches the
 * latest version from the backend and merges the two so the UI can use
 * the most complete data available.
 *
 * If the saved order is missing or invalid, the invalid-order view is shown.
 * If the backend temporarily fails, the last valid local order is still used.
 *
 * @returns {Promise<void>}
 */
async function verifyOrder() {
  const local = localStorage.getItem("order");
  
  if(!local){
    showInvalidOrder();
    return;
  }
  
  let storedOrder;
 
  try { // parse saved order from local storage
      storedOrder = JSON.parse(local);
    } catch (err) {
      console.error("Could not parse stored order:", err);
      localStorage.removeItem("order");
      showInvalidOrder();
      return;
    }

  if (!storedOrder || !storedOrder.id) { // making sure the ordwee has an id for backend
    localStorage.removeItem("order");
    showInvalidOrder();
    return;
  }
      
      
  try {
    const res = await fetch(`/orders/${storedOrder.id}`);

    // if backend unhappy, clear local copy
      if (res.status === 404) {
      localStorage.removeItem("order");
      showInvalidOrder();
      return;
    }

    // stop if backend is missinfg data
    if (!res.ok) throw new Error(`Backend returned status ${res.status}`);
        
    const backendOrder = await res.json();

    if (!backendOrder || !backendOrder.id) {
      throw new Error("No valid order returned from backend");
    }
          // merging local and backend data
  const mergedOrder = {
    ...storedOrder,
    ...backendOrder,
    customer: backendOrder.customer ?? storedOrder.customer ?? null,
    items: backendOrder.items ?? storedOrder.items ?? [],
    status: backendOrder.status ?? storedOrder.status ?? "PENDING",
    orderTime: backendOrder.orderTime ?? storedOrder.orderTime ?? storedOrder.timePlaced,
    timePlaced: backendOrder.timePlaced ?? storedOrder.timePlaced ?? storedOrder.orderTime,
    isPaid: backendOrder.isPaid ?? storedOrder.isPaid ?? false
   };

  localStorage.setItem("order", JSON.stringify(mergedOrder)); // saving clean vrsion
  orderData = mergedOrder;

  updateUI();
  } catch (err) {
    console.error("Verification failed, using stored order data:", err);

    // use last known local data instead of immediately killing the page
    orderData = storedOrder;
    updateUI();
  }
}


/**
 * Updates the order progress page with the latest order data.
 * Renders the order number, customer name, items, placed time,
 * and refreshes the progress bar and waiting time display.
 *
 * @returns {void}
 */
function updateUI() {
  if (!orderData) return; // stop if no order loaded yetr

  const rawTime = orderData.orderTime || orderData.timePlaced;
  if (!rawTime) return;

  const orderTime = new Date(rawTime);
  if (isNaN(orderTime.getTime())) return;

  const formattedTime = orderTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  document.getElementById('orderNumber').innerText =
    `Your Order #${orderData.id}`;

  document.getElementById('customerName').innerText =
    `Customer: ${orderData.customer?.name || "Guest"}`; // show customer name, or guest

  const itemsCount = document.getElementById('itemsCount');
  itemsCount.innerHTML = "";

  const items = orderData.items || []; // get order items, or use empty array if null

  if (items.length === 0) {
    itemsCount.innerHTML = "<li>No items found</li>"; // fallback message
  } else {
    items.forEach(orderItem => {
      const itemName = orderItem.item?.name || orderItem.name || "Unknown item";
      const quantity = orderItem.quantity || 1;
      itemsCount.innerHTML += `<li>${itemName} x ${quantity}</li>`;
    });
  }

  const timePlacedEl = document.getElementById('timePlaced');
  if (timePlacedEl) {
    timePlacedEl.innerText = `Time Placed: ${formattedTime}`;
  }

  updateProgressLocked(mapStatus(orderData.status));
  updateWaitingTimeUI();
}

/**
 * calculates waiting time since the order was placed
 *
 * @param {string} orderTime - iso date of order placement time
 * @returns {{minutes: number, text: string}} containing minutes 
 */
function calculateWaitingTime(orderTime) {
    const start = new Date(orderTime);

    if (isNaN(start)) return { minutes: 0, text: "0m 0s" };

    const now = new Date();

    const diff = Math.floor((now - start) / 1000);

    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;

    return { minutes, text: `${minutes}m ${seconds}s` };
}


/**
 * Updates the waiting time display on the UI 
 * current progress step based on time or status
 */
function updateWaitingTimeUI() {

    if (!orderData) return;

    const time = orderData.orderTime || orderData.timePlaced;
    const { minutes, text } = calculateWaitingTime(time);

    const element = document.getElementById("waitingTime");
    if (!element) return;

    element.innerText = "Waiting Time: " + text;

    if (minutes >= 15) {
        element.style.color = "red";
        element.innerText += " ⚠ Delayed";
    } else {
        element.style.color = "";
    }

    let step;

    if (orderData.status && orderData.status !== "PENDING") {
        step = mapStatus(orderData.status);
    } else {
        if (minutes < 2) step = 1;
        else if (minutes < 3) step = 2;
        else if (minutes < 5) step = 3;
        else step = 4;
    }

    updateProgressLocked(step);
}

/**
 * updates the visual progress bar and step indicators.
 *
 * @param {number} step current step index in the progress flow
 */
function updateProgress(step) {

    if (!progress || !steps) return;
    if (step === -1) return;

    steps.forEach((s, index) => {

        s.classList.remove('active', 'completed');

        if (index < step) {
            s.classList.add('completed');
        } 
        else if (index === step) {
            s.classList.add('active');
        }
    });

    const percent = (step / (steps.length - 1)) * 100;
    progress.style.width = percent + '%';
}


/**
 * Updates progress only if the new step is ahead of the current step.
 * Prevents flickering or backward progress updates.
 *
 * @param {number} newStep - New progress step
 */
function updateProgressLocked(newStep) {

    if (newStep > currentStep) {
        currentStep = newStep;
        updateProgress(currentStep);
    }
}

//order status
function mapStatus(status) {

    if (status === "CANCELLED") {
        showCancelled();
        return -1;
    }

    switch (status) {
        case "PENDING": return 0;
        case "SENT": return 1;
        case "PREPARING": return 2;
        case "READY": return 3;
        case "DELIVERED": return 4;
        default: return 0;
    }
}

//cancelled
function showCancelled() {

    if (progress) progress.style.width = '0%';

    steps.forEach(s => {
        s.classList.remove('active', 'completed');
    });

    document.getElementById('orderNumber').innerText = "Order Cancelled";
}

/**
 * displays an error UI when the order is invalid or not founduh
 */
function showInvalidOrder() {
    const container = document.getElementById("app");

    if (!container) return;

    container.innerHTML = `
        <div class="center-box">
            <div class="error-card">
                <h2>Order not found or invalid</h2>
                <button onclick="window.location.href='/menu.html'">
                    Back to Menu
                </button>
            </div>
        </div>
    `;
}

//test simulation
function simulateProgress() {

    const startTime = new Date(orderData.orderTime);

    setInterval(() => {

        const now = new Date();
        const minutes = (now - startTime) / 60000;

        let newStatus = "PENDING";

        if (minutes >= 15) {
            newStatus = "DELIVERED";
        } else if (minutes >= 7) {
            newStatus = "READY";
        } else if (minutes >= 3) {
            newStatus = "PREPARING";
        } else if (minutes >= 1) {
            newStatus = "SENT";
        }

        if (orderData.status !== newStatus) {
            orderData.status = newStatus;
            updateProgressLocked(mapStatus(newStatus));
        }

    }, 1000);
}
