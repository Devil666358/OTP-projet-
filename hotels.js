// Hotels Module - Complete Functionality

// Store current hotel search results
let currentHotels = [];
let selectedHotel = null;
let selectedRoom = null;

// Search Hotels
async function searchHotels(searchParams) {
    try {
        showLoader();
        
        const response = await hotelsAPI.search(searchParams);
        
        if (response.success) {
            currentHotels = response.hotels;
            displayHotels(response.hotels);
        } else {
            showNoHotelsFound();
        }
    } catch (error) {
        console.error('Error searching hotels:', error);
        showError('Failed to search hotels. Please try again.');
    } finally {
        hideLoader();
    }
}

// Display Hotels in UI
function displayHotels(hotels) {
    const container = document.getElementById('hotelsList');
    
    if (!hotels || hotels.length === 0) {
        showNoHotelsFound();
        return;
    }
    
    let html = '';
    html += `<p style="margin-bottom: 16px; color: var(--gray);">
                <i class="fas fa-hotel"></i> ${hotels.length} hotels found
            </p>`;
    
    hotels.forEach(hotel => {
        html += generateHotelCard(hotel);
    });
    
    container.innerHTML = html;
}

// Generate Hotel Card HTML
function generateHotelCard(hotel) {
    const rating = hotel.userRating || hotel.rating || 4.5;
    const ratingStars = '★'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating));
    const discount = hotel.discount || (hotel.originalPrice ? 
        Math.round(((hotel.originalPrice - hotel.price) / hotel.originalPrice) * 100) : 0);
    
    return `
        <div class="hotel-card" data-hotel-id="${hotel.id}" onclick="viewHotelDetails('${hotel.id}')">
            <div class="hotel-image">
                <img src="${hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945'}" alt="${hotel.name}">
                <span class="hotel-rating-badge">
                    <i class="fas fa-star" style="color: #f59e0b;"></i> ${rating}
                </span>
            </div>
            
            <div class="hotel-info">
                <div class="hotel-header">
                    <div>
                        <h3 class="hotel-name">${hotel.name}</h3>
                        <div class="hotel-location">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${hotel.location || hotel.city || 'Mumbai'}</span>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <div style="color: #f59e0b; font-size: 1.1rem;">${ratingStars}</div>
                        <span style="color: var(--gray); font-size: 0.85rem;">${hotel.reviews || 1000}+ reviews</span>
                    </div>
                </div>
                
                <div class="hotel-amenities">
                    ${hotel.amenities?.slice(0, 4).map(amenity => {
                        if (typeof amenity === 'string') {
                            return `<span class="amenity-tag">
                                <i class="fas fa-check-circle"></i> ${amenity}
                            </span>`;
                        }
                        return `<span class="amenity-tag">
                            <i class="fas fa-${amenity.icon || 'check-circle'}"></i> ${amenity.name || amenity}
                        </span>`;
                    }).join('')}
                    ${hotel.amenities?.length > 4 ? 
                        `<span class="amenity-tag">+${hotel.amenities.length - 4} more</span>` : ''}
                </div>
                
                <div class="hotel-price">
                    <div class="price-info">
                        <span class="price-amount">${formatCurrency(hotel.price)}</span>
                        <span class="price-per-night">/night</span>
                        ${hotel.originalPrice ? 
                            `<span style="color: var(--gray); text-decoration: line-through; margin-left: 8px;">
                                ${formatCurrency(hotel.originalPrice)}
                            </span>` : ''}
                    </div>
                    <div>
                        ${discount > 0 ? 
                            `<span style="background: var(--success-color); color: white; padding: 4px 12px; border-radius: 20px; font-size: 0.85rem;">
                                ${discount}% OFF
                            </span>` : ''}
                    </div>
                </div>
                
                <button class="btn btn-primary" style="width: 100%; margin-top: 20px;" onclick="viewHotelDetails('${hotel.id}')">
                    <i class="fas fa-eye"></i> View Details
                </button>
            </div>
        </div>
    `;
}

// View Hotel Details
async function viewHotelDetails(hotelId) {
    try {
        showLoader();
        
        const response = await hotelsAPI.getDetails(hotelId);
        
        if (response.success) {
            selectedHotel = response.hotel;
            
            // Store in session for booking page
            sessionStorage.setItem('selectedHotel', JSON.stringify(selectedHotel));
            
            // Redirect to hotel details or booking page
            window.location.href = `/pages/booking.html?hotelId=${hotelId}&type=hotel`;
        }
    } catch (error) {
        console.error('Error loading hotel details:', error);
        showError('Failed to load hotel details. Please try again.');
    } finally {
        hideLoader();
    }
}

// Select Room
function selectRoom(roomId, price) {
    selectedRoom = {
        id: roomId,
        price: price
    };
    
    // Highlight selected room
    document.querySelectorAll('.room-card').forEach(card => {
        card.style.border = '2px solid var(--light-gray)';
    });
    const selectedCard = document.querySelector(`[data-room-id="${roomId}"]`);
    if (selectedCard) {
        selectedCard.style.border = '2px solid var(--primary-color)';
    }
    
    // Update booking button
    const bookBtn = document.getElementById('bookHotelBtn');
    if (bookBtn) {
        bookBtn.disabled = false;
        bookBtn.innerHTML = `<i class="fas fa-calendar-check"></i> Book Now • ${formatCurrency(price)}`;
    }
}

// Filter Hotels
function filterHotels() {
    let filteredHotels = [...currentHotels];
    
    // Price filter
    const priceSlider = document.getElementById('priceSlider');
    if (priceSlider) {
        const maxPrice = parseInt(priceSlider.value);
        document.getElementById('selectedPrice').textContent = formatCurrency(maxPrice) + '+';
        filteredHotels = filteredHotels.filter(hotel => hotel.price <= maxPrice);
    }
    
    // Star rating filter
    const selectedStars = [];
    document.querySelectorAll('.star-filter:checked').forEach(cb => {
        selectedStars.push(parseInt(cb.value));
    });
    if (selectedStars.length > 0) {
        filteredHotels = filteredHotels.filter(hotel => 
            selectedStars.includes(Math.floor(hotel.rating || hotel.userRating || 4))
        );
    }
    
    // Amenities filter
    const selectedAmenities = [];
    document.querySelectorAll('.amenity-filter:checked').forEach(cb => {
        selectedAmenities.push(cb.value);
    });
    if (selectedAmenities.length > 0) {
        filteredHotels = filteredHotels.filter(hotel => {
            const hotelAmenities = hotel.amenities?.map(a => 
                typeof a === 'string' ? a.toLowerCase() : (a.name || a).toLowerCase()
            ) || [];
            return selectedAmenities.some(amenity => 
                hotelAmenities.some(hAmenity => hAmenity.includes(amenity.toLowerCase()))
            );
        });
    }
    
    displayHotels(filteredHotels);
}

// Sort Hotels
function sortHotels(sortBy) {
    const sortedHotels = [...currentHotels];
    
    switch(sortBy) {
        case 'price-low':
            sortedHotels.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            sortedHotels.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            sortedHotels.sort((a, b) => (b.userRating || b.rating || 0) - (a.userRating || a.rating || 0));
            break;
        case 'name':
            sortedHotels.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }
    
    displayHotels(sortedHotels);
}

// Book Hotel
async function bookHotel(hotelData) {
    try {
        if (!isAuthenticated()) {
            sessionStorage.setItem('bookingData', JSON.stringify(hotelData));
            window.location.href = '/pages/login.html?redirect=booking&type=hotel';
            return;
        }
        
        showLoader();
        
        const response = await hotelsAPI.book(hotelData);
        
        if (response.success) {
            // Store booking for payment
            sessionStorage.setItem('currentBooking', JSON.stringify(response.booking));
            
            // Redirect to payment
            window.location.href = `/pages/payment.html?bookingId=${response.booking.id}&type=hotel`;
        }
    } catch (error) {
        console.error('Error booking hotel:', error);
        showError('Failed to book hotel. Please try again.');
    } finally {
        hideLoader();
    }
}

// No Hotels Found
function showNoHotelsFound() {
    const container = document.getElementById('hotelsList');
    container.innerHTML = `
        <div class="no-flights">
            <i class="fas fa-hotel"></i>
            <h3>No Hotels Found</h3>
            <p>We couldn't find any hotels matching your search criteria.</p>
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
    
    const container = document.querySelector('.hotels-container');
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
        applyFilters.addEventListener('click', filterHotels);
    }
    
    // Clear filters button
    const clearFilters = document.getElementById('clearFilters');
    if (clearFilters) {
        clearFilters.addEventListener('click', function() {
            document.querySelectorAll('.filter-option input').forEach(cb => {
                cb.checked = false;
            });
            if (priceSlider) {
                priceSlider.value = 50000;
                document.getElementById('selectedPrice').textContent = '₹50,000+';
            }
            displayHotels(currentHotels);
        });
    }
    
    // Sort dropdown
    const sortSelect = document.getElementById('sortHotels');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            sortHotels(this.value);
        });
    }
});