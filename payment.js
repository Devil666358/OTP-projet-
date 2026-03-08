// Razorpay Payment Integration

// Initialize Razorpay
function loadRazorpayScript() {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = resolve;
        script.onerror = reject;
        document.body.appendChild(script);
    });
}

// Create payment order
async function createPaymentOrder(amount, bookingId) {
    try {
        const response = await paymentAPI.createOrder(amount);
        return response.order;
    } catch (error) {
        console.error('Error creating order:', error);
        throw error;
    }
}

// Initialize payment
async function initiatePayment(amount, bookingDetails) {
    try {
        // Load Razorpay script
        await loadRazorpayScript();
        
        // Create order
        const order = await createPaymentOrder(amount, bookingDetails.id);
        
        // Get user details
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        // Razorpay options
        const options = {
            key: 'rzp_test_YOUR_KEY_ID', // Replace with your Razorpay key
            amount: order.amount,
            currency: order.currency,
            name: 'TravelGo',
            description: `Booking #${bookingDetails.id}`,
            order_id: order.id,
            image: 'https://your-domain.com/logo.png',
            
            handler: async function(response) {
                // Payment successful
                const verificationData = {
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                    bookingId: bookingDetails.id
                };
                
                try {
                    const verifyResponse = await paymentAPI.verifyPayment(verificationData);
                    
                    if (verifyResponse.success) {
                        // Show success message
                        showPaymentSuccess(response.razorpay_payment_id);
                        
                        // Redirect to confirmation page
                        setTimeout(() => {
                            window.location.href = `/pages/confirmation.html?booking=${bookingDetails.id}`;
                        }, 2000);
                    }
                } catch (error) {
                    console.error('Payment verification failed:', error);
                    showPaymentError('Payment verification failed. Please contact support.');
                }
            },
            
            prefill: {
                name: user.name || '',
                email: user.email || '',
                contact: user.phone || ''
            },
            
            notes: {
                address: 'Online Travel Platform',
                booking_id: bookingDetails.id
            },
            
            theme: {
                color: '#2563eb'
            },
            
            modal: {
                ondismiss: function() {
                    console.log('Payment modal closed');
                    showPaymentError('Payment cancelled');
                }
            }
        };
        
        // Initialize Razorpay
        const razorpay = new Razorpay(options);
        
        // Open payment modal
        razorpay.open();
        
    } catch (error) {
        console.error('Payment initiation failed:', error);
        showPaymentError('Failed to initiate payment. Please try again.');
    }
}

// Payment success handler
function showPaymentSuccess(paymentId) {
    const container = document.querySelector('.payment-container');
    
    const successDiv = document.createElement('div');
    successDiv.className = 'payment-success';
    successDiv.innerHTML = `
        <div class="success-icon">
            <i class="fas fa-check-circle"></i>
        </div>
        <h2>Payment Successful!</h2>
        <p>Your payment has been processed successfully.</p>
        <p class="payment-id">Payment ID: ${paymentId}</p>
        <p>Redirecting to confirmation page...</p>
        <div class="loader"></div>
    `;
    
    if (container) {
        container.innerHTML = '';
        container.appendChild(successDiv);
    }
}

// Payment error handler
function showPaymentError(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-error';
    alertDiv.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    
    const paymentSection = document.querySelector('.payment-section');
    if (paymentSection) {
        paymentSection.insertBefore(alertDiv, paymentSection.firstChild);
        
        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    }
}

// Handle payment button click
document.addEventListener('DOMContentLoaded', () => {
    const payButton = document.getElementById('payNowBtn');
    
    if (payButton) {
        payButton.addEventListener('click', async (e) => {
            e.preventDefault();
            
            // Check if user is authenticated
            if (!isAuthenticated()) {
                showAlert('error', 'Please login to continue');
                setTimeout(() => {
                    window.location.href = '/pages/login.html';
                }, 2000);
                return;
            }
            
            // Get booking details
            const bookingDetails = {
                id: 'BK' + Date.now(),
                amount: document.getElementById('totalAmount')?.value || 1000
            };
            
            // Disable button and show loading
            payButton.disabled = true;
            payButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            
            // Initiate payment
            await initiatePayment(bookingDetails.amount, bookingDetails);
            
            // Re-enable button
            payButton.disabled = false;
            payButton.innerHTML = '<i class="fas fa-lock"></i> Pay Now';
        });
    }
});