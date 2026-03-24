/* commit marker */

const REFRESH_MS = 3000;
const USE_TEST_DATA = true; 

let orderData = {};
let progress;
let steps;

document.addEventListener('DOMContentLoaded', async () => {
    progress = document.getElementById('progress');
    steps = document.querySelectorAll('.step');

    await loadOrder();

    // waiting time update
    setInterval(loadOrder, REFRESH_MS);
    setInterval(updateWaitingTimeUI, 1000);

    // ensure simulate runs only once
    if (USE_TEST_DATA) {
        simulateProgress();
    }
});

//fetch backend/test data
async function loadOrder() {

    if (USE_TEST_DATA) {

        console.log("Using TEST DATA");

        // fix: keep fixed time for test data
        if (!window.fixedOrderTime) {
            window.fixedOrderTime = new Date(Date.now() - 14.5 * 60000).toISOString();
        }

        orderData = {
            id: 112,
            customer: { name: "Justin Time" },
            items: [
                { item: { name: "Burger" } },
                { item: { name: "Wings" } },
                { item: { name: "Orange Juice" } }
            ],
            orderTime: window.fixedOrderTime,
            status: "PENDING"
        };

    } else {

        try {
            const res = await fetch('/order/current');

            if (!res.ok) throw new Error(`Server error: ${res.status}`);

            const data = await res.json();

            // order time consiwwstent 
            if (!window.fixedOrderTime) {
                window.fixedOrderTime = data.orderTime || data.timePlaced;
            }

            orderData = data;
            orderData.orderTime = window.fixedOrderTime;

        } catch (err) {
            console.error("Backend error:", err);
            return;
        }
    }

    updateUI();
} // missing bracket

//ui update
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

    document.getElementById('itemsCount').innerText =
        `Items: ${(orderData.items || [])
            .map(i => i.item?.name)
            .join(' ,  ')}`;

    // FIX: only set once
    const timePlacedEl = document.getElementById('timePlaced');
    if (!timePlacedEl.dataset.set) {
        timePlacedEl.innerText = `Time Placed: ${formattedTime}`;
        timePlacedEl.dataset.set = "true";
    }

    updateProgress(mapStatus(orderData.status));
    updateWaitingTimeUI();
}

//waiting time and delayed logic
function calculateWaitingTime(orderTime) {
    const now = new Date();
    const start = new Date(orderTime);
    if (isNaN(start)) return 0;

    const diff = (now - start) / 1000; // seconds
    const minutes = Math.floor(diff / 60);
    const seconds = Math.floor(diff % 60);

    return `${minutes}m ${seconds}s`;
}

function updateWaitingTimeUI() {

    if (!orderData) return;

    const time = orderData.orderTime || orderData.timePlaced;
    const waitingTime = calculateWaitingTime(time);

    const element = document.getElementById("waitingTime");
    if (!element) return;

    element.innerText = "Waiting Time: " + waitingTime;

    const [minutesStr] = waitingTime.split('m');
    const minutes = parseInt(minutesStr, 10);

    if (minutes >= 15) {
        element.style.color = "red";
        element.innerText += " ⚠ Delayed";
    } else {
        element.style.color = "";
    }
}

//progress
function updateProgress(step) {

    if (step === -1) return; // stop when cancelled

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

//status 
function mapStatus(status) {

    if (status === "CANCELLED") {
        showCancelled();
        return -1; // stop progress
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

// CANCELLED UI
function showCancelled() {

    progress.style.width = '0%';

    steps.forEach(s => {
        s.classList.remove('active', 'completed');
    });

    document.getElementById('orderNumber').innerText = "Order Cancelled";
}

//test simulation to make sure ui working good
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
            updateProgress(mapStatus(newStatus));
        }

    }, 1000);
}