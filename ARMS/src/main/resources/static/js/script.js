document.addEventListener('DOMContentLoaded', function() {

    const cartCount = document.querySelector('.basket-count');
    let count = 0;

    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');

    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            count++
            cartCount.textContent = count;

            cartCount.computedStyleMap.transform = 'scale(1.2)';
            setTimeout(() => {
                cartCount.computedStyleMap.transform = 'scale(1)';
            }, 200);

        })
    })
})

