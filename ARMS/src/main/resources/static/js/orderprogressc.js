/*commit marker*/


let orderData = JSON.parse(localStorage.getItem("currentOrder"));

if (!orderData) {
    orderData = {
        orderNumber: 112,
        customerName: "Justin Time",
        itemsCount: "Burger, Wings, Orange Juice",
        timePlaced: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        }),
        status: 2
    }
}

document.getElementById('orderNumber').innerText = `Your Order #${orderData.orderNumber}`;
document.getElementById('customerName').innerText = `Customer: ${orderData.customerName}`;
document.getElementById('itemsCount').innerText = `Items: ${orderData.itemsCount}`;
document.getElementById('timePlaced').innerText = `Time Placed: ${orderData.timePlaced}`;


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


// comment