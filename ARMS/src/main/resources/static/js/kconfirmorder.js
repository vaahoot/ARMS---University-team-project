// this allows kitchen staff to confirm or mark orders as unavailable :)))
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll(".confirm-btn").forEach(button => {
        button.addEventListener("click", function() {
            const orderButtons = this.closest(".order-buttons");
            orderButtons.innerHTML = '';
            const status = document.createElement('div');
            status.classList.add('order-status', 'confirmed');
            status.innerText = 'Order Confirmed ✅';
            orderButtons.appendChild(status);
        });
    });

    document.querySelectorAll(".unavailable-btn").forEach(button => {
        button.addEventListener("click", function() {
            const orderButtons = this.closest(".order-buttons");
            orderButtons.innerHTML = '';
            const status = document.createElement('div');
            status.classList.add('order-status', 'unavailable');
            status.innerText = 'Item(s) Unavailable ❌';

           
            orderButtons.appendChild(status);
        });
    });
});