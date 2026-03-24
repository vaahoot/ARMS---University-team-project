/* commit marker */

const REFRESH_MS = 3000;
const USE_TEST_DATA = false; 

let orderData = {};
let progress;
let steps;

document.addEventListener('DOMContentLoaded', async () => {
    progress = document.getElementById('progress');
    steps = document.querySelectorAll('.step');

    await loadOrder();

    // waiting time update
    setInterval(updateWaitingTimeUI, 1000);
});

//fetch backend/test data

async function loadOrder() {

    if (USE_TEST_DATA) {

        console.log("Using TEST DATA");

        orderData = {
            id: 112,
            customer: { name: "Justin Time" },
            items: [
                { item: { name: "Burger" } },
                { item: { name: "Wings" } },
                { item: { name: "Orange Juice" } }
            ],
            orderTime: new Date(Date.now() - 14.5 * 60000).toISOString(),
            status: "RECEIVED"
        };

    } else {

        try {
            const res = await fetch('/order/current');

            if (!res.ok) throw new Error(`Server error: ${res.status}`);

            const data = await res.json();

            orderData = data;

        } catch (err) {
            console.error("Backend error:", err);
            return;
        }
    }

    updateUI();

    // only simulate in test mode
    if (USE_TEST_DATA) {
        simulateProgress();
    }
}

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

    document.getElementById('timePlaced').innerText =
        `Time Placed: ${formattedTime}`;

    updateProgress(mapStatus(orderData.status));
    updateWaitingTimeUI();
}

//waiting time and delayed logic

function calculateWaitingTime(orderTime) {
    const now = new Date();
    const start = new Date(orderTime);
    if (isNaN(start)) return 0;

    return Math.floor((now - start) / 60000);
}

function updateWaitingTimeUI() {

    if (!orderData) return;

    const time = orderData.orderTime || orderData.timePlaced;
    const waitingTime = calculateWaitingTime(time);

    const element = document.getElementById("waitingTime");

    element.innerText = "Waiting Time: " + waitingTime + " minutes";

    if (waitingTime >= 15) {
        element.style.color = "red";
        element.innerText += " ⚠ Delayed";
    } else {
        element.style.color = "";
    }
}

//progress

function updateProgress(step) {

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
    switch (status) {
        case "ORDER RECEIVED": return 0;
        case "PREPARING": return 1;
        case "COOKING": return 2;
        case "READY": return 3;
        case "SERVED": return 4;
        default: return 0;
    }
}

//test simulation to make sure ui working good

function simulateProgress() {

    const startTime = new Date(orderData.orderTime);

    setInterval(() => {

        const now = new Date();
        const minutes = (now - startTime) / 60000;

        let newStatus = "RECEIVED";

        if (minutes >= 15) {
            newStatus = "READY";
        } else if (minutes >= 12) {
            newStatus = "READY";
        } else if (minutes >= 7) {
            newStatus = "COOKING";
        } else if (minutes >= 3) {
            newStatus = "PREPARING";
        }

        if (orderData.status !== newStatus) {
            orderData.status = newStatus;
            updateProgress(mapStatus(newStatus));
        }

    }, 1000);
}