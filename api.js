// API Configuration
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000/api'
    : '/api';

// API Request Helper
async function apiRequest(endpoint, method = 'GET', data = null, token = null) {
    const headers = {
        'Content-Type': 'application/json'
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        method,
        headers,
        credentials: 'include'
    };

    if (data && (method === 'POST' || method === 'PUT')) {
        config.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'API request failed');
        }

        return result;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Auth API
const authAPI = {
    signup: (userData) => apiRequest('/auth/signup', 'POST', userData),
    login: (credentials) => apiRequest('/auth/login', 'POST', credentials),
    getUser: () => {
        const token = localStorage.getItem('token');
        return apiRequest('/auth/user', 'GET', null, token);
    },
    updateProfile: (profileData) => {
        const token = localStorage.getItem('token');
        return apiRequest('/auth/profile', 'PUT', profileData, token);
    }
};

// Flights API
const flightsAPI = {
    search: (params) => {
        const queryString = new URLSearchParams(params).toString();
        return apiRequest(`/flights/search?${queryString}`);
    },
    getDetails: (id) => apiRequest(`/flights/${id}`),
    getPopular: () => apiRequest('/flights/popular'),
    book: (bookingData) => {
        const token = localStorage.getItem('token');
        return apiRequest('/flights/book', 'POST', bookingData, token);
    }
};

// Hotels API
const hotelsAPI = {
    search: (params) => {
        const queryString = new URLSearchParams(params).toString();
        return apiRequest(`/hotels/search?${queryString}`);
    },
    getDetails: (id) => apiRequest(`/hotels/${id}`),
    getPopular: () => apiRequest('/hotels/popular'),
    book: (bookingData) => {
        const token = localStorage.getItem('token');
        return apiRequest('/hotels/book', 'POST', bookingData, token);
    }
};

// Bookings API
const bookingsAPI = {
    getMyBookings: () => {
        const token = localStorage.getItem('token');
        return apiRequest('/bookings/my-bookings', 'GET', null, token);
    },
    getDetails: (id) => {
        const token = localStorage.getItem('token');
        return apiRequest(`/bookings/${id}`, 'GET', null, token);
    },
    cancel: (id) => {
        const token = localStorage.getItem('token');
        return apiRequest(`/bookings/${id}/cancel`, 'PUT', null, token);
    }
};

// Payment API
const paymentAPI = {
    createOrder: (amount, currency = 'INR') => {
        const token = localStorage.getItem('token');
        return apiRequest('/payment/create-order', 'POST', { 
            amount, 
            currency,
            receipt: `receipt_${Date.now()}`
        }, token);
    },
    verifyPayment: (paymentData) => {
        const token = localStorage.getItem('token');
        return apiRequest('/payment/verify', 'POST', paymentData, token);
    },
    getStatus: (orderId) => {
        const token = localStorage.getItem('token');
        return apiRequest(`/payment/status/${orderId}`, 'GET', null, token);
    }
};