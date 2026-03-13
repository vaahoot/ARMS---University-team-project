/*commit marker*/


let orderData = JSON.parse(localStorage.getItem("currentOrder"));

if (!orderData) {
    orderData = {
        orderNumber: 112,
        customerName: "Justin Time",
        itemsCount: "Burger, Wings, Orange Juice",
        timePlaced: new Date().toISOString(),
        status: 2
    }
}

const orderTime = new Date(orderData.timePlaced);

const formattedTime = orderTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
});

const waitingTime = calculateWaitingTime(orderData.timePlaced);

const waitingElement = document.getElementById("waitingTime");

waitingElement.innerText = "Waiting Time: " + waitingTime + " minutes";

if (waitingTime >= 15) {
    waitingElement.style.color = "red";
    waitingElement.innerText += " ⚠ Delayed";
}


function calculateWaitingTime(orderTime) {
    
    const now = new Date();
    const start = new Date(orderTime);

    const diff = Math.floor((now-start)/ 60000);

    return diff;
}



document.getElementById('orderNumber').innerText = `Your Order #${orderData.orderNumber}`;
document.getElementById('customerName').innerText = `Customer: ${orderData.customerName}`;
document.getElementById('itemsCount').innerText = `Items: ${orderData.itemsCount}`;
document.getElementById('timePlaced').innerText = `Time Placed: ${formattedTime}`;


const progress = document.getElementById('progress');
const steps = document.querySelectorAll('.step');

function updateProgress(step) {
    steps.forEach((s, index) => {
        if(index <= step){
            s.classList.add('active');
        } else {
            s.classList.remove('active');
        }
    });
    const percent = (step / (steps.length - 1)) * 100;
    progress.style.width = percent + '%';
}


updateProgress(orderData.status);

const interval = setInterval(() => {

    if (orderData.status < steps.length - 1) {
        orderData.status++;
        updateProgress(orderData.status);
    } else {
        clearInterval(interval); 
    }

}, 3000); 

setInterval(() => {

    const updatedTime = calculateWaitingTime(orderData.timePlaced);

    const element = document.getElementById("waitingTime");

    element.innerText = "Waiting Time: " + updatedTime + " minutes";

    if (updatedTime >= 15) {
        element.style.color = "red";
        element.innerText += " ⚠ Delayed";
    }

}, 60000);


// comment