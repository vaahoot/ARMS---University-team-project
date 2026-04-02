/**
 * @fileoverview This script handles the logic for the basket counter.
 * @module script
 */

/**
 * Initialises the basket counter on page load.
 * Attaches click listeners to all "Add to Cart" buttons.
 * Each click increments the displayed basket count.
 * Note: the scale animation on `cartCount` uses `computedStyleMap` incorrectly
 * and does not currently produce a visual effect.
 * @type {HTMLElement}
 * @listens DOMContentLoaded
 * @function eventListener function
 */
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

