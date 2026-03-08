// Booking Module - Complete Functionality

let currentBooking = null;
let selectedSeats = [];
let passengersList = [];

// Load Booking Details
async function loadBookingDetails(flightId, travelClass, passengerCount) {
    try {
        showLoader();
        
        // Try to get from session first
        const storedBooking = sessionStorage.getItem('bookingData');
        if (storedBooking) {
            const bookingData = JSON.parse(storedBooking);
            displayBookingDetails(bookingData);
            return;
        }
        
        // Otherwise fetch from API
        const response = await flightsAPI.getDetails(flightId);
        
        if (response.success) {
            const bookingData = {
                flightId: flightId,
                flight: response.flight,
                passengers: passengerCount,
                class: travelClass,
                totalPrice: calculateTotalPrice(response.flight, passengerCount, travelClass)
            };
            
            displayBookingDetails(bookingData);
            sessionStorage.setItem('bookingData', JSON.stringify(bookingData));
        }
    } catch (error) {
        console.error('Error loading booking details:', error);
        showError('Failed to load booking details. Please try again.');
    } finally {
        hideLoader();
    }
}

// Display Booking Details
function displayBookingDetails(bookingData) {
    currentBooking = bookingData;
    
    // Display flight details
    displayFlightDetails(bookingData.flight);
    
    // Generate passenger forms
    generatePassengerForms(bookingData.passengers);
    
    // Generate seat selection
    generateSeatMap();
    
    // Display price breakdown
    displayPriceBreakdown(bookingData);
}

// Display Flight Details
function displayFlightDetails(flight) {
    const container = document.getElementById('flightDetails');
    
    if (!container) return;
    
    const html = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center; gap: 20px;">
                <div style="width: 60px; height: 60px; background: var(--light-gray); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
                    <i class="fas fa-plane" style="font-size: 1.5rem; color: var(--primary-color);"></i>
                </div>
                <div>
                    <h3 style="margin-bottom: 4px;">${flight.airline} • ${flight.flightNumber}</h3>
                    <p style="color: var(--gray);">${flight.from?.city || 'Delhi'} (${flight.from?.code || 'DEL'}) → ${flight.to?.city || 'Mumbai'} (${flight.to?.code || 'BOM'})</p>
                </div>
            </div>
            <div style="text-align: right;">
                <p style="font-size: 0.9rem; color: var(--gray);">Duration</p>
                <p style="font-weight: 600;">${flight.duration || '2h 30m'}</p>
            </div>
        </div>
        
        <div style="display: flex; gap: 40px; margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--light-gray);">
            <div>
                <p style="font-size: 0.85rem; color: var(--gray); margin-bottom: 4px;">Departure</p>
                <p style="font-size: 1.25rem; font-weight: 700;">${flight.from?.time || '08:00'}</p>
                <p style="color: var(--gray);">${flight.from?.date || formatDate(new Date())}</p>
            </div>
            <div>
                <p style="font-size: 0.85rem; color: var(--gray); margin-bottom: 4px;">Arrival</p>
                <p style="font-size: 1.25rem; font-weight: 700;">${flight.to?.time || '10:30'}</p>
                <p style="color: var(--gray);">${flight.to?.date || formatDate(new Date())}</p>
            </div>
            <div>
                <p style="font-size: 0.85rem; color: var(--gray); margin-bottom: 4px;">Baggage</p>
                <p style="font-weight: 600;"><i class="fas fa-suitcase"></i> ${flight.baggage?.checkin || '15kg'} Check-in</p>
                <p style="color: var(--gray);"><i class="fas fa-bag"></i> ${flight.baggage?.cabin || '7kg'} Cabin</p>
            </div>
            <div>
                <p style="font-size: 0.85rem; color: var(--gray); margin-bottom: 4px;">Class</p>
                <p style="font-weight: 600; text-transform: capitalize;">${currentBooking?.class || 'Economy'}</p>
                <p style="color: var(--success-color);">${flight.refundable ? 'Refundable' : 'Non-refundable'}</p>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

// Generate Passenger Forms
function generatePassengerForms(count) {
    const container = document.getElementById('passengerForms');
    
    if (!container) return;
    
    let html = '';
    passengersList = [];
    
    for (let i = 0; i < count; i++) {
        const passengerNumber = i + 1;
        html += `
            <div class="passenger-card" data-passenger="${i}">
                <div class="passenger-header">
                    <h4>Passenger ${passengerNumber}</h4>
                    <span style="color: var(--gray);">Adult</span>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" id="passenger${i}Name" placeholder="As on government ID" required>
                    </div>
                    <div class="form-group">
                        <label>Date of Birth</label>
                        <input type="date" id="passenger${i}Dob" required>
                    </div>
                    <div class="form-group">
                        <label>Gender</label>
                        <select id="passenger${i}Gender">
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>ID Proof Type</label>
                        <select id="passenger${i}IdType">
                            <option value="aadhar">Aadhar Card</option>
                            <option value="passport">Passport</option>
                            <option value="pan">PAN Card</option>
                            <option value="voter">Voter ID</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>ID Number</label>
                        <input type="text" id="passenger${i}IdNumber" placeholder="Enter ID number" required>
                    </div>
                    <div class="form-group">
                        <label>Seat Number</label>
                        <input type="text" id="passenger${i}Seat" placeholder="Select seat" readonly>
                    </div>
                </div>
            </div>
        `;
        
        // Initialize passenger object
        passengersList.push({
            index: i,
            name: '',
            dob: '',
            gender: 'male',
            idType: 'aadhar',
            idNumber: '',
            seat: null
        });
    }
    
    container.innerHTML = html;
}

// Add Another Passenger
function addPassenger() {
    const currentCount = passengersList.length;
    const maxPassengers = 9;
    
    if (currentCount >= maxPassengers) {
        alert(`Maximum ${maxPassengers} passengers allowed per booking.`);
        return;
    }
    
    const container = document.getElementById('passengerForms');
    const passengerNumber = currentCount + 1;
    
    const passengerHtml = `
        <div class="passenger-card" data-passenger="${currentCount}" style="margin-top: 16px;">
            <div class="passenger-header">
                <h4>Passenger ${passengerNumber}</h4>
                <span style="color: var(--gray);">Adult</span>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label>Full Name</label>
                    <input type="text" id="passenger${currentCount}Name" placeholder="As on government ID" required>
                </div>
                <div class="form-group">
                    <label>Date of Birth</label>
                    <input type="date" id="passenger${currentCount}Dob" required>
                </div>
                <div class="form-group">
                    <label>Gender</label>
                    <select id="passenger${currentCount}Gender">
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                    </select>
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label>ID Proof Type</label>
                    <select id="passenger${currentCount}IdType">
                        <option value="aadhar">Aadhar Card</option>
                        <option value="passport">Passport</option>
                        <option value="pan">PAN Card</option>
                        <option value="voter">Voter ID</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>ID Number</label>
                    <input type="text" id="passenger${currentCount}IdNumber" placeholder="Enter ID number" required>
                </div>
                <div class="form-group">
                    <label>Seat Number</label>
                    <input type="text" id="passenger${currentCount}Seat" placeholder="Select seat" readonly>
                </div>
            </div>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', passengerHtml);
    
    // Add to passengers list
    passengersList.push({
        index: currentCount,
        name: '',
        dob: '',
        gender: 'male',
        idType: 'aadhar',
        idNumber: '',
        seat: null
    });
    
    // Update total price
    updateTotalPrice();
}

// Generate Seat Map
function generateSeatMap() {
    const container = document.getElementById('seatSelection');
    
    if (!container) return;
    
    const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
    const columns = [1, 2, 3, 4, 5, 6];
    
    let html = `
        <div style="display: flex; gap: 40px; margin-bottom: 20px;">
            <div style="display: flex; align-items: center; gap: 8px;">
                <div style="width: 20px; height: 20px; border: 2px solid var(--light-gray); border-radius: 4px;"></div>
                <span>Available</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
                <div style="width: 20px; height: 20px; background: var(--primary-color); border-radius: 4px;"></div>
                <span>Selected</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
                <div style="width: 20px; height: 20px; background: var(--light-gray); border-radius: 4px;"></div>
                <span>Booked</span>
            </div>
        </div>
        
        <div style="text-align: center; margin-bottom: 20px;">
            <i class="fas fa-cockpit" style="font-size: 2rem; color: var(--gray);"></i>
            <p style="color: var(--gray); font-size: 0.85rem;">COCKPIT</p>
        </div>
    `;
    
    rows.forEach(row => {
        html += `<div style="display: flex; justify-content: center; gap: 20px; margin-bottom: 10px;">`;
        
        columns.forEach(col => {
            const seatNumber = `${row}${col}`;
            const isBooked = [1, 2, 3, 4].includes(Math.random() > 0.7); // Random booked seats
            const isSelected = selectedSeats.includes(seatNumber);
            
            let seatClass = 'seat available';
            if (isBooked) seatClass = 'seat booked';
            if (isSelected) seatClass = 'seat selected';
            
            html += `
                <div class="${seatClass}" onclick="selectSeat('${seatNumber}', this)">
                    ${seatNumber}
                </div>
            `;
        });
        
        html += `</div>`;
        
        // Add aisle after every 3 rows
        if (row === 'C' || row === 'F') {
            html += `<div style="height: 20px;"></div>`;
        }
    });
    
    container.innerHTML = html;
}

// Select Seat
function selectSeat(seatNumber, element) {
    // Check if seat is available
    if (element.classList.contains('booked')) {
        alert('This seat is already booked');
        return;
    }
    
    const passengerCount = passengersList.length;
    
    // Check if we have enough passengers to assign seats
    if (selectedSeats.length >= passengerCount) {
        alert(`You can only select ${passengerCount} seat(s) for ${passengerCount} passenger(s)`);
        return;
    }
    
    // Toggle selection
    if (element.classList.contains('selected')) {
        element.classList.remove('selected');
        selectedSeats = selectedSeats.filter(s => s !== seatNumber);
        
        // Remove seat from passenger
        const passengerIndex = passengersList.findIndex(p => p.seat === seatNumber);
        if (passengerIndex !== -1) {
            passengersList[passengerIndex].seat = null;
            document.getElementById(`passenger${passengerIndex}Seat`).value = '';
        }
    } else {
        element.classList.add('selected');
        selectedSeats.push(seatNumber);
        
        // Assign seat to next passenger without seat
        const nextPassenger = passengersList.findIndex(p => !p.seat);
        if (nextPassenger !== -1) {
            passengersList[nextPassenger].seat = seatNumber;
            document.getElementById(`passenger${nextPassenger}Seat`).value = seatNumber;
        }
    }
}

// Display Price Breakdown
function displayPriceBreakdown(bookingData) {
    const container = document.getElementById('priceBreakdown');
    
    if (!container) return;
    
    const basePrice = bookingData.totalPrice || 4500;
    const taxes = Math.round(basePrice * 0.1); // 10% tax
    const convenienceFee = 199;
    const total = basePrice + taxes + convenienceFee;
    
    const html = `
        <div class="summary-item">
            <span>Base Fare (${bookingData.passengers} Passenger${bookingData.passengers > 1 ? 's' : ''})</span>
            <span>${formatCurrency(basePrice)}</span>
        </div>
        <div class="summary-item">
            <span>Taxes & Fees</span>
            <span>${formatCurrency(taxes)}</span>
        </div>
        <div class="summary-item">
            <span>Convenience Fee</span>
            <span>${formatCurrency(convenienceFee)}</span>
        </div>
        <div class="fare-breakdown">
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <span>Base Fare Breakdown:</span>
                <span>${formatCurrency(bookingData.flight?.price?.[bookingData.class] || 4500)} × ${bookingData.passengers}</span>
            </div>
            <div style="display: flex; justify-content: space-between; color: var(--gray); font-size: 0.85rem;">
                <span>Includes:</span>
                <span>₹500 discount applied</span>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    document.getElementById('totalAmount').textContent = formatCurrency(total);
    
    // Store total for payment
    if (currentBooking) {
        currentBooking.finalTotal = total;
    }
}

// Update Total Price
function updateTotalPrice() {
    if (currentBooking) {
        displayPriceBreakdown(currentBooking);
    }
}

// Validate Passenger Details
function validatePassengerDetails() {
    for (let i = 0; i < passengersList.length; i++) {
        const nameInput = document.getElementById(`passenger${i}Name`);
        const dobInput = document.getElementById(`passenger${i}Dob`);
        const idInput = document.getElementById(`passenger${i}IdNumber`);
        const seatInput = document.getElementById(`passenger${i}Seat`);
        
        if (!nameInput || !nameInput.value.trim()) {
            alert(`Please enter name for passenger ${i + 1}`);
            return false;
        }
        
        if (!dobInput || !dobInput.value) {
            alert(`Please enter date of birth for passenger ${i + 1}`);
            return false;
        }
        
        if (!idInput || !idInput.value.trim()) {
            alert(`Please enter ID number for passenger ${i + 1}`);
            return false;
        }
        
        if (!seatInput || !seatInput.value) {
            alert(`Please select a seat for passenger ${i + 1}`);
            return false;
        }
        
        // Update passengers list
        passengersList[i].name = nameInput.value.trim();
        passengersList[i].dob = dobInput.value;
        passengersList[i].idNumber = idInput.value.trim();
        passengersList[i].seat = seatInput.value;
        passengersList[i].gender = document.getElementById(`passenger${i}Gender`)?.value || 'male';
        passengersList[i].idType = document.getElementById(`passenger${i}IdType`)?.value || 'aadhar';
    }
    
    return true;
}

// Proceed to Payment
async function proceedToPayment() {
    try {
        // Validate passenger details
        if (!validatePassengerDetails()) {
            return;
        }
        
        // Validate contact details
        const email = document.getElementById('contactEmail')?.value;
        const phone = document.getElementById('contactPhone')?.value;
        
        if (!email || !isValidEmail(email)) {
            alert('Please enter a valid email address');
            return;
        }
        
        if (!phone || !isValidPhone(phone)) {
            alert('Please enter a valid 10-digit phone number');
            return;
        }
        
        showLoader();
        
        // Prepare booking data
        const bookingData = {
            flightId: currentBooking.flightId,
            passengers: passengersList,
            totalPrice: currentBooking.finalTotal || currentBooking.totalPrice,
            class: currentBooking.class,
            contactDetails: {
                email: email,
                phone: phone,
                emergencyPhone: document.getElementById('emergencyPhone')?.value || ''
            },
            seatNumbers: passengersList.map(p => p.seat)
        };
        
        // Create booking via API
        const response = await flightsAPI.book(bookingData);
        
        if (response.success) {
            // Store booking for payment
            sessionStorage.setItem('currentBooking', JSON.stringify(response.booking));
            
            // Clear session data
            sessionStorage.removeItem('bookingData');
            
            // Redirect to payment
            window.location.href = `/pages/payment.html?bookingId=${response.booking.id}`;
        }
    } catch (error) {
        console.error('Error creating booking:', error);
        showError('Failed to create booking. Please try again.');
    } finally {
        hideLoader();
    }
}

// Show Error
function showError(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-error';
    alertDiv.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    
    const container = document.querySelector('.booking-container');
    if (container) {
        container.insertBefore(alertDiv, container.firstChild);
        setTimeout(() => alertDiv.remove(), 5000);
    }
}

// Show/Hide Loader
function showLoader() {
    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'block';
}

function hideLoader() {
    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'none';
}

// Calculate Total Price Helper
function calculateTotalPrice(flight, passengers, travelClass) {
    const basePrice = flight.price?.[travelClass] || flight.price?.economy || flight.price || 4500;
    return basePrice * passengers;
}

// Initialize Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Proceed to payment button
    const paymentBtn = document.getElementById('proceedToPayment');
    if (paymentBtn) {
        paymentBtn.addEventListener('click', proceedToPayment);
    }
    
    // Contact email validation
    const contactEmail = document.getElementById('contactEmail');
    if (contactEmail) {
        contactEmail.addEventListener('blur', function() {
            if (this.value && !isValidEmail(this.value)) {
                this.style.borderColor = 'var(--danger-color)';
            } else {
                this.style.borderColor = 'var(--light-gray)';
            }
        });
    }
    
    // Contact phone validation
    const contactPhone = document.getElementById('contactPhone');
    if (contactPhone) {
        contactPhone.addEventListener('blur', function() {
            if (this.value && !isValidPhone(this.value)) {
                this.style.borderColor = 'var(--danger-color)';
            } else {
                this.style.borderColor = 'var(--light-gray)';
            }
        });
    }
});