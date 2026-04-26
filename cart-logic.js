(function() {
    const CART_KEY = 'legitstore_cart';

    function getCart() {
        const cart = localStorage.getItem(CART_KEY);
        return cart ? JSON.parse(cart) : [];
    }

    function saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        updateCartCount();
    }

    function updateCartCount() {
        const cart = getCart();
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        const countElements = document.querySelectorAll('.cart-value');
        countElements.forEach(el => {
            el.textContent = count;
        });
    }

    function addToCart(product) {
        let cart = getCart();
        const existingItem = cart.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += product.quantity;
        } else {
            cart.push(product);
        }
        saveCart(cart);
        alert('Product added to cart!');
    }

    // Luhn Algorithm for Card Validation
    function validateCardNumber(number) {
        let sum = 0;
        let shouldDouble = false;
        for (let i = number.length - 1; i >= 0; i--) {
            let digit = parseInt(number.charAt(i));
            if (shouldDouble) {
                if ((digit *= 2) > 9) digit -= 9;
            }
            sum += digit;
            shouldDouble = !shouldDouble;
        }
        return (sum % 10) === 0 && number.length >= 13 && number.length <= 19;
    }

    document.addEventListener('submit', function(e) {
        if (e.target.classList.contains('cart')) {
            e.preventDefault();
            const form = e.target;
            const productId = form.querySelector('input[name="add-to-cart"]').value;
            const productName = document.querySelector('.product_title')?.textContent || 'Product ' + productId;
            const productPriceText = document.querySelector('.woocommerce-Price-amount bdi')?.textContent || '$0.00';
            const productPrice = parseFloat(productPriceText.replace(/[^0-9.]/g, ''));
            const productImage = document.querySelector('.woocommerce-product-gallery__image img')?.src || '';

            const product = {
                id: productId,
                name: productName,
                price: productPrice,
                image: productImage,
                quantity: 1
            };

            addToCart(product);
        }
    });

    window.addEventListener('DOMContentLoaded', function() {
        if (window.location.pathname.includes('/cart/')) {
            renderCart();
        } else if (window.location.pathname.includes('/checkout/')) {
            renderCheckout();
        }
        updateCartCount();
    });

    function renderCart() {
        const cartContainer = document.querySelector('.woocommerce');
        if (!cartContainer) return;
        const cart = getCart();
        if (cart.length === 0) {
            cartContainer.innerHTML = `
                <div class="woocommerce-notices-wrapper"></div>
                <div class="wc-empty-cart-message">
                    <div class="cart-empty woocommerce-info" role="status">Your cart is currently empty.</div>
                </div>
                <p class="return-to-shop">
                    <a class="button wc-backward" href="../shop/index.html">Return to shop</a>
                </p>
            `;
            return;
        }

        let total = 0;
        let cartHtml = `
            <div class="woocommerce-notices-wrapper"></div>
            <table class="shop_table shop_table_responsive cart woocommerce-cart-form__contents" cellspacing="0">
                <thead>
                    <tr>
                        <th class="product-remove">&nbsp;</th>
                        <th class="product-thumbnail">&nbsp;</th>
                        <th class="product-name">Product</th>
                        <th class="product-price">Price</th>
                        <th class="product-quantity">Quantity</th>
                        <th class="product-subtotal">Subtotal</th>
                    </tr>
                </thead>
                <tbody>
        `;

        cart.forEach((item, index) => {
            const subtotal = item.price * item.quantity;
            total += subtotal;
            cartHtml += `
                <tr class="woocommerce-cart-form__cart-item cart_item">
                    <td class="product-remove"><a href="#" class="remove" data-index="${index}">&times;</a></td>
                    <td class="product-thumbnail"><img width="300" height="225" src="${item.image}" class="attachment-woocommerce_thumbnail" alt=""></td>
                    <td class="product-name" data-title="Product"><a href="#">${item.name}</a></td>
                    <td class="product-price" data-title="Price"><span class="woocommerce-Price-amount amount"><bdi><span class="woocommerce-Price-currencySymbol">$</span>${item.price.toFixed(2)}</bdi></span></td>
                    <td class="product-quantity" data-title="Quantity"><input type="number" class="qty" step="1" min="0" value="${item.quantity}" data-index="${index}"></td>
                    <td class="product-subtotal" data-title="Subtotal"><span class="woocommerce-Price-amount amount"><bdi><span class="woocommerce-Price-currencySymbol">$</span>${subtotal.toFixed(2)}</bdi></span></td>
                </tr>
            `;
        });

        cartHtml += `
                </tbody>
            </table>
            <div class="cart-collaterals">
                <div class="cart_totals">
                    <h2>Cart totals</h2>
                    <table cellspacing="0" class="shop_table">
                        <tr class="cart-subtotal"><th>Subtotal</th><td><span class="amount">$${total.toFixed(2)}</span></td></tr>
                        <tr class="order-total"><th>Total</th><td><strong><span class="amount">$${total.toFixed(2)}</span></strong></td></tr>
                    </table>
                    <div class="wc-proceed-to-checkout">
                        <a href="../checkout/index.html" class="checkout-button button alt">Proceed to checkout</a>
                    </div>
                </div>
            </div>
        `;
        cartContainer.innerHTML = cartHtml;

        document.querySelectorAll('.remove').forEach(btn => btn.addEventListener('click', function(e) {
            e.preventDefault();
            const cart = getCart();
            cart.splice(this.dataset.index, 1);
            saveCart(cart);
            renderCart();
        }));

        document.querySelectorAll('.qty').forEach(input => input.addEventListener('change', function() {
            const cart = getCart();
            const val = parseInt(this.value);
            if (val <= 0) cart.splice(this.dataset.index, 1);
            else cart[this.dataset.index].quantity = val;
            saveCart(cart);
            renderCart();
        }));
    }

    function renderCheckout() {
        const checkoutContainer = document.querySelector('.woocommerce');
        if (!checkoutContainer) return;
        const cart = getCart();
        if (cart.length === 0) {
            checkoutContainer.innerHTML = '<div class="woocommerce-info">Your cart is empty.</div>';
            return;
        }

        let total = 0;
        let orderItemsHtml = '';
        cart.forEach(item => {
            const subtotal = item.price * item.quantity;
            total += subtotal;
            orderItemsHtml += `
                <tr class="cart_item">
                    <td class="product-name">${item.name}&nbsp;<strong class="product-quantity">&times;&nbsp;${item.quantity}</strong></td>
                    <td class="product-total"><span class="amount">$${subtotal.toFixed(2)}</span></td>
                </tr>
            `;
        });

        checkoutContainer.innerHTML = `
            <div id="checkout-overlay" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(255,255,255,0.9); z-index:9999; flex-direction:column; align-items:center; justify-content:center;">
                <div class="spinner-border text-primary mb-3" style="width: 3rem; height: 3rem;" role="status"></div>
                <h4 class="fw-bold">Processing Your Order...</h4>
                <p class="text-muted">Please do not refresh the page.</p>
            </div>
            <form name="checkout" method="post" class="checkout woocommerce-checkout" action="#" id="checkout_form">
                <div class="row">
                    <div class="col-lg-4 col-md-6 mb-4">
                        <div class="card shadow-sm h-100">
                            <div class="card-header bg-white"><h4 class="mb-0">Billing & Shipping</h4></div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">First name <span class="text-danger">*</span></label>
                                        <input type="text" class="form-control" name="billing_first_name" id="billing_first_name" required>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Last name <span class="text-danger">*</span></label>
                                        <input type="text" class="form-control" name="billing_last_name" id="billing_last_name" required>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Country / Region <span class="text-danger">*</span></label>
                                    <select name="billing_country" id="billing_country" class="form-select">
                                        <option value="US">United States (US)</option>
                                        <option value="CA">Canada</option>
                                        <option value="GB">United Kingdom (UK)</option>
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Street address <span class="text-danger">*</span></label>
                                    <input type="text" class="form-control mb-2" name="billing_address_1" id="billing_address_1" placeholder="House number and street name" required>
                                    <input type="text" class="form-control" name="billing_address_2" placeholder="Apartment, suite, unit, etc. (optional)">
                                </div>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">Town / City <span class="text-danger">*</span></label>
                                        <input type="text" class="form-control" name="billing_city" id="billing_city" required>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">State <span class="text-danger">*</span></label>
                                        <input type="text" class="form-control" name="billing_state" id="billing_state" required>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Postcode / ZIP <span class="text-danger">*</span></label>
                                    <input type="text" class="form-control" name="billing_postcode" id="billing_postcode" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Phone <span class="text-danger">*</span></label>
                                    <input type="tel" class="form-control" name="billing_phone" id="billing_phone" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Email address <span class="text-danger">*</span></label>
                                    <input type="email" class="form-control" name="billing_email" id="billing_email" required>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-lg-4 col-md-6 mb-4">
                        <div class="card shadow-sm h-100">
                            <div class="card-header bg-white"><h4 class="mb-0">Your Order</h4></div>
                            <div class="card-body">
                                <table class="table table-borderless">
                                    <thead>
                                        <tr class="border-bottom">
                                            <th>Product</th>
                                            <th class="text-end">Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${orderItemsHtml}
                                    </tbody>
                                    <tfoot>
                                        <tr class="border-top">
                                            <th>Subtotal</th>
                                            <td class="text-end">$${total.toFixed(2)}</td>
                                        </tr>
                                        <tr class="h5">
                                            <th>Total</th>
                                            <td class="text-end text-primary fw-bold">$${total.toFixed(2)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div class="col-lg-4 col-md-12 mb-4">
                        <div class="card shadow-sm border-primary h-100">
                            <div class="card-header bg-primary text-white"><h4 class="mb-0">Payment Method</h4></div>
                            <div class="card-body">
                                <div class="payment-methods">
                                    <div class="form-check mb-3">
                                        <input class="form-check-input" type="radio" name="payment_method" id="pay_cc" value="cc" checked>
                                        <label class="form-check-label d-flex align-items-center" for="pay_cc">
                                            <strong>Credit Card</strong>
                                            <img src="../assets/img/cards.png" alt="Cards" class="ms-auto" style="height: 25px;">
                                        </label>
                                    </div>
                                    <div id="cc_fields" class="p-3 bg-light rounded mb-4">
                                        <div class="mb-3">
                                            <label class="form-label small fw-bold">Card Holder <span class="text-danger">*</span></label>
                                            <input type="text" class="form-control" name="cc_holder" id="cc_holder" placeholder="Name on card">
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label small fw-bold">Card Number <span class="text-danger">*</span></label>
                                            <input type="text" class="form-control" name="cc_number" id="cc_number" placeholder="•••• •••• •••• ••••">
                                            <div id="cc_error" class="text-danger small mt-1" style="display:none;">Incorrect card number. Please use a real card.</div>
                                        </div>
                                        <div class="row">
                                            <div class="col-7 mb-3">
                                                <label class="form-label small fw-bold">Expiry (MM/YY) <span class="text-danger">*</span></label>
                                                <input type="text" class="form-control" name="cc_expiry" id="cc_expiry" placeholder="MM / YY">
                                            </div>
                                            <div class="col-5 mb-3">
                                                <label class="form-label small fw-bold">CVC <span class="text-danger">*</span></label>
                                                <input type="text" class="form-control" name="cc_cvc" id="cc_cvc" placeholder="CVC">
                                            </div>
                                        </div>
                                    </div>

                                    <div class="form-check mb-3">
                                        <input class="form-check-input" type="radio" name="payment_method" id="pay_btc" value="btc">
                                        <label class="form-check-label d-flex align-items-center" for="pay_btc">
                                            <strong>Bitcoin</strong>
                                            <img src="../assets/img/bitcoin.png" alt="Bitcoin" class="ms-auto" style="height: 25px;">
                                        </label>
                                    </div>
                                    <div id="btc_info" class="p-3 bg-light rounded mb-4" style="display:none;">
                                        <div class="mb-3">
                                            <label class="form-label small fw-bold">Bitcoin Address</label>
                                            <div class="input-group">
                                                <input type="text" class="form-control form-control-sm bg-white" value="bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh" readonly id="btc_address">
                                                <button class="btn btn-outline-secondary btn-sm" type="button" onclick="copyBTC()"><i class="fas fa-copy"></i></button>
                                            </div>
                                        </div>
                                        <hr>
                                        <div class="buy-btc">
                                            <p class="small fw-bold mb-1 text-primary"><i class="fas fa-info-circle"></i> How to buy Bitcoin?</p>
                                            <ul class="list-unstyled mb-0" style="font-size: 0.75rem;">
                                                <li>1. Use <strong>Cash App</strong> or <strong>Coinbase</strong>.</li>
                                                <li>2. Send Bitcoin to address above.</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <button type="submit" class="btn btn-primary btn-lg w-100 mt-3" id="place_order_btn">Place Order</button>
                                <div class="text-center mt-3">
                                    <i class="fas fa-lock text-muted me-1"></i> <span class="small text-muted">Secure Encrypted Checkout</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        `;

        const ccFields = document.getElementById('cc_fields');
        const btcInfo = document.getElementById('btc_info');
        document.querySelectorAll('input[name="payment_method"]').forEach(radio => {
            radio.addEventListener('change', function() {
                if (this.value === 'cc') {
                    ccFields.style.display = 'block';
                    btcInfo.style.display = 'none';
                } else {
                    ccFields.style.display = 'none';
                    btcInfo.style.display = 'block';
                }
            });
        });

        const ccInput = document.getElementById('cc_number');
        const ccError = document.getElementById('cc_error');
        if (ccInput) {
            ccInput.addEventListener('blur', function() {
                const val = this.value.replace(/\s/g, '');
                if (val && !validateCardNumber(val)) {
                    ccError.style.display = 'block';
                    this.classList.add('is-invalid');
                } else {
                    ccError.style.display = 'none';
                    this.classList.remove('is-invalid');
                }
            });
        }

        document.getElementById('checkout_form').addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Check for missing details
            const requiredFields = [
                'billing_first_name', 'billing_last_name', 'billing_address_1', 
                'billing_city', 'billing_state', 'billing_postcode', 
                'billing_phone', 'billing_email'
            ];
            
            let missing = false;
            requiredFields.forEach(id => {
                const field = document.getElementById(id);
                if (!field.value.trim()) {
                    field.classList.add('is-invalid');
                    missing = true;
                } else {
                    field.classList.remove('is-invalid');
                }
            });

            if (missing) {
                alert('Please fill in all required billing details.');
                return;
            }

            const method = document.querySelector('input[name="payment_method"]:checked').value;
            if (method === 'cc') {
                const ccNum = document.getElementById('cc_number').value.replace(/\s/g, '');
                const ccHolder = document.getElementById('cc_holder').value.trim();
                const ccExpiry = document.getElementById('cc_expiry').value.trim();
                const ccCvc = document.getElementById('cc_cvc').value.trim();

                if (!ccHolder || !ccNum || !ccExpiry || !ccCvc) {
                    alert('Please complete all credit card fields.');
                    return;
                }

                if (!validateCardNumber(ccNum)) {
                    alert('Incorrect card number. Please use a real card.');
                    return;
                }
            }

            // Show loading overlay
            const overlay = document.getElementById('checkout-overlay');
            overlay.style.display = 'flex';

            // Prepare order data
            const orderData = {
                name: document.getElementById('billing_first_name').value + ' ' + document.getElementById('billing_last_name').value,
                orderNum: 'LS-' + Math.floor(100000 + Math.random() * 900000),
                date: new Date().toLocaleDateString(),
                time: new Date().toLocaleTimeString(),
                address: `${document.getElementById('billing_address_1').value}, ${document.getElementById('billing_city').value}, ${document.getElementById('billing_state').value} ${document.getElementById('billing_postcode').value}, ${document.getElementById('billing_country').value}`
            };
            localStorage.setItem('last_order_data', JSON.stringify(orderData));

            // Delay for 3-5 seconds
            const delay = Math.floor(Math.random() * (5000 - 3000 + 1)) + 3000;
            setTimeout(() => {
                localStorage.removeItem(CART_KEY);
                window.location.href = '../order-confirmation/index.html';
            }, delay);
        });
    }

    window.copyBTC = function() {
        const copyText = document.getElementById("btc_address");
        copyText.select();
        copyText.setSelectionRange(0, 99999);
        navigator.clipboard.writeText(copyText.value);
        alert("Bitcoin address copied!");
    }

    updateCartCount();
})();
