// Main JavaScript File

// DOM Elements
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const tabBtns = document.querySelectorAll('.tab-btn');
const searchForms = document.querySelectorAll('.search-form');
const logoutBtn = document.getElementById('logoutBtn');

// Mobile Navigation Toggle
if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
}

// Search Tabs
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all tabs and forms
        tabBtns.forEach(b => b.classList.remove('active'));
        searchForms.forEach(f => f.classList.remove('active'));
        
        // Add active class to clicked tab
        btn.classList.add('active');
        
        // Show corresponding form
        const tabId = btn.dataset.tab;
        document.getElementById(`${tabId}Search`).classList.add('active');
    });
});

// Set default date for flight search
const departDate = document.getElementById('departDate');
if (departDate) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    departDate.value = tomorrow.toISOString().split('T')[0];
}

// Load popular destinations
async function loadPopularDestinations() {
    try {
        const destinations = [
            {
                id: 1,
                name: 'Mumbai',
                country: 'India',
                image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f',
                price: '₹4,999',
                type: 'flight'
            },
            {
                id: 2,
                name: 'Goa',
                country: 'India',
                image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2',
                price: '₹3,499',
                type: 'package'
            },
            {
                id: 3,
                name: 'Manali',
                country: 'India',
                image: 'https://images.unsplash.com/photo-1626621449277-ff8e3c2f6e5d',
                price: '₹6,999',
                type: 'hotel'
            },
            {
                id: 4,
                name: 'Dubai',
                country: 'UAE',
                image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c',
                price: '₹24,999',
                type: 'flight'
            }
        ];

        const container = document.getElementById('popularDestinations');
        
        destinations.forEach(dest => {
            const card = document.createElement('div');
            card.className = 'destination-card';
            card.innerHTML = `
                <img src="${dest.image}" alt="${dest.name}" class="destination-img">
                <div class="destination-info">
                    <h3>${dest.name}</h3>
                    <p>${dest.country}</p>
                    <div class="destination-price">
                        <span class="price">${dest.price}</span>
                        <span class="badge badge-${dest.type}">${dest.type}</span>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading destinations:', error);
    }
}

// Search flights function
window.searchFlights = function() {
    const from = document.getElementById('fromCity')?.value || 'Delhi';
    const to = document.getElementById('toCity')?.value || 'Mumbai';
    const date = document.getElementById('departDate')?.value || '';
    const passengers = document.getElementById('passengers')?.value || '1';
    
    // Store search params in session storage
    sessionStorage.setItem('flightSearch', JSON.stringify({
        from,
        to,
        date,
        passengers
    }));
    
    // Redirect to flights page
    window.location.href = '/pages/flights.html';
};

// Check authentication status
async function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    
    const authButtons = document.getElementById('authButtons');
    const profileMenu = document.getElementById('profileMenu');
    const userName = document.getElementById('userName');
    
    if (token && user) {
        // User is logged in
        if (authButtons) authButtons.style.display = 'none';
        if (profileMenu) {
            profileMenu.style.display = 'block';
            if (userName) userName.textContent = user.name || 'User';
        }
    } else {
        // User is not logged in
        if (authButtons) authButtons.style.display = 'flex';
        if (profileMenu) profileMenu.style.display = 'none';
    }
}

// Logout function
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    loadPopularDestinations();
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-menu') && !e.target.closest('.nav-toggle')) {
            if (navMenu?.classList.contains('active')) {
                navMenu.classList.remove('active');
            }
        }
    });
});