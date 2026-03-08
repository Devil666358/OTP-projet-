// Flights Module - Complete Functionality

// Store current flight search results
let currentFlights = [];
let selectedFlight = null;

// Search Flights
async function searchFlights(searchParams) {
    try {
        showLoader();
        
        const response = await flightsAPI.search(searchParams);
        
        if (response.success) {
            currentFlights = response.flights;
            displayFlights(response.flights);
            updateSearchSummary(response.searchParams);
        } else {
            showNoFlightsFound();
        }
    } catch (error) {
        console.error('Error searching flights:', error);
        showError('Failed to search flights. Please try again.');
    } finally {
        hideLoader();
    }
}

// Display Flights in UI
function displayFlights(flights) {
    const container = document.getElementById('flightsList');
    
    if (!flights || flights.length === 0) {
        showNoFlightsFound();
        return;
    }
    
    let html = '';
    html += `<p style="margin-bottom: 16px; color: var(--gray);">
                <i class="fas fa-plane"></i> ${flights.length} flights found
            </p>`;
    
    flights.forEach(flight => {
        html += generateFlightCard(flight);
    });
    
    container.innerHTML = html;
    
    // Add click handlers to flight cards
    document.querySelectorAll('.flight-card').forEach(card => {
        card.addEventListener('click', function(e) {
            // Don't trigger if clicking on button
            if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
                return;
            }
            const flightId = this.dataset.flightId;
            selectFlight(flightId);
        });
    });
}

// Generate Flight Card HTML
function generateFlightCard(flight) {
    const price = flight.price?.economy || flight.price || 4500;
    const discount = flight.originalPrice ? Math.round(((flight.originalPrice - price) / flight.originalPrice) * 100) : 0;
    
    return `
        <div class="flight-card" data-flight-id="${flight.id}">
            <div class="flight-header">
                <div class="airline-info">
                    <div class="airline-logo">
                        <i class="fas fa-plane"></i>
                    </div>
                    <div class="airline-details">
                        <h4>${flight.airline}</h4>
                        <p>${flight.flightNumber} • ${flight.airlineCode || ''}</p>
                    </div>
                </div>
                <div class="flight-baggage">
                    <i class="fas fa-suitcase"></i> ${flight.baggage?.checkin || '15kg'}
                </div>
            </div>
            
            <div class="flight-route">
                <div class="route-point">
                    <div class="time">${flight.from?.time || '08:00'}</div>
                    <div class="airport">${flight.from?.code || 'DEL'}</div>
                    <div class="city-name">${flight.from?.city || 'Delhi'}</div>
                </div>
                
                <div class="duration">
                    <span class="stops">${flight.stops === 0 ? 'Non-stop' : flight.stops + ' Stop'}</span>
                    <div class="duration-line"></div>
                    <span class="duration-time">${flight.duration || '2h 30m'}</span>
                </div>
                
                <div class="route-point">
                    <div class="time">${flight.to?.time || '10:30'}</div>
                    <div class="airport">${flight.to?.code || 'BOM'}</div>
                    <div class="city-name">${flight.to?.city || 'Mumbai'}</div>
                </div>
            </div>
            
            <div class="flight-footer">
                <div class="price-section">
                    <span class="price-label">Starting from</span>
                    <div>
                        <span class="price-amount">${formatCurrency(price)}</span>
                        ${flight.originalPrice ? 
                            `<span class="original-price">${formatCurrency(flight.originalPrice)}</span>` : ''}
                    </div>
                    ${discount > 0 ? 
                        `<span style="color: var(--success-color); font-size: 0.85rem;">Save ${discount}%</span>` : ''}
                </div>
                <button class="btn btn-primary book-btn" onclick="selectFlight('${flight.id}')">
                    <i class="fas fa-ticket-alt"></i> Select
                </button>
            </div>
            
            <div style="display: flex; gap: 20px; margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--light-gray); font-size: 0.85rem; color: var(--gray);">
                <span><i class="fas fa-utensils"></i> ${flight.meals?.join(', ') || 'Meals included'}</span>
                <span><i class="fas fa-chair"></i> ${flight.seatsAvailable?.economy || 45} seats left</span>
                <span><i class="fas fa-exchange-alt"></i> ${flight.refundable ? 'Refundable' : 'Non-refundable'}</span>
            </div>
        </div>
    `;
}

// Select Flight for Booking
async function selectFlight(flightId) {
    try {
        // Check if user is logged in
        if (!isAuthenticated()) {
            // Store selected flight in session
            sessionStorage.setItem('selectedFlight', flightId);
            window.location.href = '/pages/login.html?redirect=flights&flight=' + flightId;
            return;
        }
        
        showLoader();
        
        // Get flight details
        const response = await flightsAPI.getDetails(flightId);
        
        if (response.success) {
            selectedFlight = response.flight;
            
            // Get passengers from search params
            const urlParams = new URLSearchParams(window.location.search);
            const passengers = urlParams.get('passengers') || '1';
            const passengerCount = parseInt(passengers.split(' ')[0]) || 1;
            
            // Store in session for booking page
            const bookingData = {
                flightId: flightId,
                flight: selectedFlight,
                passengers: passengerCount,
                class: urlParams.get('class') || 'economy',
                totalPrice: calculateTotalPrice(selectedFlight, passengerCount, urlParams.get('class'))
            };
            
            sessionStorage.setItem('bookingData', JSON.stringify(bookingData));
            
            // Redirect to booking page
            window.location.href = `/pages/booking.html?flightId=${flightId}&passengers=${passengerCount}`;
        }
    } catch (error) {
        console.error('Error selecting flight:', error);
        showError('Failed to load flight details. Please try again.');
    } finally {
        hideLoader();
    }
}

// Calculate Total Price
function calculateTotalPrice(flight, passengers, travelClass = 'economy') {
    const basePrice = flight.price?.[travelClass] || flight.price?.economy || flight.price || 4500;
    return basePrice * passengers;
}

// Update Search Summary
function updateSearchSummary(params) {
    const summaryFrom = document.getElementById('summaryFrom');
    const summaryTo = document.getElementById('summaryTo');
    const summaryDate = document.getElementById('summaryDate');
    const summaryPassengers = document.getElementById('summaryPassengers');
    
    if (summaryFrom) summaryFrom.textContent = params.from || 'DEL';
    if (summaryTo) summaryTo.textContent = params.to || 'BOM';
    if (summaryDate) summaryDate.textContent = params.date ? formatDate(params.date, 'DD MMM YYYY') : formatDate(new Date(), 'DD MMM YYYY');
    if (summaryPassengers) summaryPassengers.textContent = params.passengers?.split(' ')[0] || '1';
}

// Filter Flights
function filterFlights() {
    let filteredFlights = [...currentFlights];
    
    // Price filter
    const priceSlider = document.getElementById('priceSlider');
    if (priceSlider) {
        const maxPrice = parseInt(priceSlider.value);
        document.getElementById('selectedPrice').textContent = formatCurrency(maxPrice) + '+';
        filteredFlights = filteredFlights.filter(flight => {
            const price = flight.price?.economy || flight.price || 0;
            return price <= maxPrice;
        });
    }
    
    // Airline filter
    const selectedAirlines = [];
    document.querySelectorAll('.airline-filter:checked').forEach(cb => {
        selectedAirlines.push(cb.value);
    });
    if (selectedAirlines.length > 0) {
        filteredFlights = filteredFlights.filter(flight => 
            selectedAirlines.includes(flight.airline)
        );
    }
    
    // Stops filter
    const selectedStops = [];
    document.querySelectorAll('.stops-filter:checked').forEach(cb => {
        selectedStops.push(parseInt(cb.value));
    });
    if (selectedStops.length > 0) {
        filteredFlights = filteredFlights.filter(flight => 
            selectedStops.includes(flight.stops)
        );
    }
    
    // Departure time filter
    const selectedTimes = [];
    document.querySelectorAll('.time-filter:checked').forEach(cb => {
        selectedTimes.push(cb.value);
    });
    if (selectedTimes.length > 0) {
        filteredFlights = filteredFlights.filter(flight => {
            const hour = parseInt(flight.from?.time?.split(':')[0] || '8');
            if (selectedTimes.includes('morning') && hour >= 6 && hour < 12) return true;
            if (selectedTimes.includes('afternoon') && hour >= 12 && hour < 18) return true;
            if (selectedTimes.includes('evening') && hour >= 18 && hour < 24) return true;
            return false;
        });
    }
    
    displayFlights(filteredFlights);
}

// Sort Flights
function sortFlights(sortBy) {
    const sortedFlights = [...currentFlights];
    
    switch(sortBy) {
        case 'price-low':
            sortedFlights.sort((a, b) => {
                const priceA = a.price?.economy || a.price || 0;
                const priceB = b.price?.economy || b.price || 0;
                return priceA - priceB;
            });
            break;
        case 'price-high':
            sortedFlights.sort((a, b) => {
                const priceA = a.price?.economy || a.price || 0;
                const priceB = b.price?.economy || b.price || 0;
                return priceB - priceA;
            });
            break;
        case 'duration':
            sortedFlights.sort((a, b) => {
                const durationA = parseInt(a.duration) || 150;
                const durationB = parseInt(b.duration) || 150;
                return durationA - durationB;
            });
            break;
        case 'departure':
            sortedFlights.sort((a, b) => {
                const timeA = a.from?.time || '08:00';
                const timeB = b.from?.time || '08:00';
                return timeA.localeCompare(timeB);
            });
            break;
    }
    
    displayFlights(sortedFlights);
}

// No Flights Found
function showNoFlightsFound() {
    const container = document.getElementById('flightsList');
    container.innerHTML = `
        <div class="no-flights">
            <i class="fas fa-plane-slash"></i>
            <h3>No Flights Found</h3>
            <p>We couldn't find any flights matching your search criteria.</p>
            <a href="/pages/home.html" class="btn btn-primary">
                <i class="fas fa-search"></i> Modify Search
            </a>
        </div>
    `;
}

// Show Error
function showError(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-error';
    alertDiv.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    
    const container = document.querySelector('.flights-container');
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

// Initialize Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Price slider
    const priceSlider = document.getElementById('priceSlider');
    if (priceSlider) {
        priceSlider.addEventListener('input', function() {
            document.getElementById('selectedPrice').textContent = formatCurrency(this.value) + '+';
        });
    }
    
    // Apply filters button
    const applyFilters = document.getElementById('applyFilters');
    if (applyFilters) {
        applyFilters.addEventListener('click', filterFlights);
    }
    
    // Clear filters button
    const clearFilters = document.getElementById('clearFilters');
    if (clearFilters) {
        clearFilters.addEventListener('click', function() {
            document.querySelectorAll('.filter-option input').forEach(cb => {
                cb.checked = false;
            });
            if (priceSlider) {
                priceSlider.value = 20000;
                document.getElementById('selectedPrice').textContent = '₹20,000+';
            }
            displayFlights(currentFlights);
        });
    }
    
    // Sort dropdown
    const sortSelect = document.getElementById('sortFlights');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            sortFlights(this.value);
        });
    }
});