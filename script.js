// DOM Elements
const seatModal = document.getElementById('seatModal');
const paymentModal = document.getElementById('paymentModal');
const confirmationModal = document.getElementById('confirmationModal');
const searchModal = document.getElementById('searchModal');
const cityModal = document.getElementById('cityModal');
const theatreModal = document.getElementById('theatreModal');
const bookButtons = document.querySelectorAll('.btn-book-now');
const closeButtons = document.querySelectorAll('.close-modal');
const proceedToPaymentBtn = document.querySelector('#seatModal .btn-primary');
const payNowBtn = document.querySelector('#paymentModal .btn-primary');
const backToSeatsBtn = document.getElementById('backToSeats');
const cancelBookingBtn = document.getElementById('cancelBooking');
const selectedSeatsEl = document.getElementById('selectedSeats');
const totalAmountEl = document.getElementById('totalAmount');
const timerEl = document.getElementById('timer');
const searchInput = document.querySelector('.search-input');
const searchBtn = document.querySelector('.btn-search');
const searchDropdown = document.getElementById('searchDropdown');
const bookingsList = document.querySelector('.bookings-list');
const noBookingsEl = document.querySelector('.no-bookings');
const theatresNavLink = document.querySelector('.nav-link[href="#theatres"]');
const paymentBackBtn = document.getElementById('paymentBack');
const BOOKING_STORAGE_KEY = 'cinemaBookBookings';
let bookings = [];

// Movie data for search
const moviesData = [
    { title: 'Avengers: Endgame', genre: 'Action, Sci-Fi', duration: '3h 2m', rating: '8.5' },
    { title: 'The Dark Knight', genre: 'Action, Crime', duration: '2h 32m', rating: '9.0' },
    { title: 'Inception', genre: 'Sci-Fi, Thriller', duration: '2h 28m', rating: '8.8' },
    { title: 'Interstellar', genre: 'Sci-Fi, Drama', duration: '2h 49m', rating: '8.6' },
    { title: 'Vikram', genre: 'Action, Thriller', duration: '2h 33m', rating: '8.8' },
    { title: 'Jailer', genre: 'Action, Drama', duration: '2h 48m', rating: '9.2' },
    { title: 'Leo', genre: 'Action, Crime', duration: '2h 44m', rating: '8.6' },
    { title: 'Kaathal - The Core', genre: 'Romance, Drama', duration: '2h 26m', rating: '8.4' },
    { title: 'Oh My Dog', genre: 'Comedy, Family', duration: '2h 14m', rating: '8.1' },
    { title: 'Titanic', genre: 'Romance, Drama', duration: '3h 15m', rating: '7.8' },
    { title: 'The Shawshank Redemption', genre: 'Drama', duration: '2h 22m', rating: '9.3' },
    { title: 'Pulp Fiction', genre: 'Crime, Drama', duration: '2h 34m', rating: '8.9' }
];

// Seat selection variables
let selectedSeats = [];
let seatTimer;
let timeLeft = 300; // 5 minutes in seconds
let selectedCity = '';
let selectedTheatre = '';
let currentMovie = '';
let lastBookingId = '';

// Theatre data
const theatresData = {
    chennai: [
        {
            name: 'PVR Grand Mall',
            rating: '4.5',
            location: 'Velachery',
            screens: 5,
            movies: ['Vikram', 'Jailer', 'Leo']
        },
        {
            name: 'INOX Phoenix Mall',
            rating: '4.3',
            location: 'Anna Nagar',
            screens: 4,
            movies: ['Vikram', 'Kaathal', 'Oh My Dog']
        },
        {
            name: 'AGS Cinemas',
            rating: '4.2',
            location: 'T. Nagar',
            screens: 3,
            movies: ['Jailer', 'Leo', 'Kaathal']
        }
    ],
    bangalore: [
        {
            name: 'PVR Forum Mall',
            rating: '4.4',
            location: 'Koramangala',
            screens: 6,
            movies: ['Vikram', 'Jailer', 'Leo']
        },
        {
            name: 'INOX Garuda Mall',
            rating: '4.1',
            location: 'Jayanagar',
            screens: 4,
            movies: ['Kaathal', 'Oh My Dog']
        }
    ],
    mumbai: [
        {
            name: 'PVR Juhu',
            rating: '4.6',
            location: 'Juhu',
            screens: 7,
            movies: ['Vikram', 'Jailer', 'Leo', 'Kaathal']
        },
        {
            name: 'INOX Nariman Point',
            rating: '4.3',
            location: 'Nariman Point',
            screens: 5,
            movies: ['Vikram', 'Oh My Dog']
        }
    ],
    delhi: [
        {
            name: 'PVR Select Citywalk',
            rating: '4.5',
            location: 'Saket',
            screens: 6,
            movies: ['Jailer', 'Leo', 'Kaathal']
        },
        {
            name: 'INOX Connaught Place',
            rating: '4.2',
            location: 'Connaught Place',
            screens: 4,
            movies: ['Vikram', 'Oh My Dog']
        }
    ],
    hyderabad: [
        {
            name: 'PVR Inorbit Mall',
            rating: '4.3',
            location: 'Hitech City',
            screens: 5,
            movies: ['Vikram', 'Jailer', 'Leo']
        }
    ],
    pune: [
        {
            name: 'PVR Phoenix Mall',
            rating: '4.1',
            location: 'Viman Nagar',
            screens: 4,
            movies: ['Kaathal', 'Oh My Dog']
        }
    ]
};

// Seat prices
const seatPrices = {
    regular: 12,
    premium: 15,
    vip: 20
};

// Initialize event listeners
function initializeEventListeners() {
    // Book now buttons
    bookButtons.forEach(button => {
        button.addEventListener('click', function() {
            currentMovie = this.closest('.movie-card').querySelector('h3').textContent;
            openSeatModal();
        });
    });

    // Close modal buttons
    closeButtons.forEach(button => {
        button.addEventListener('click', closeAllModals);
    });

    // Search functionality
    searchInput.addEventListener('input', handleSearchInput);
    searchInput.addEventListener('focus', showSearchDropdown);
    searchInput.addEventListener('blur', hideSearchDropdown);
    searchBtn.addEventListener('click', handleSearch);

    // Close search dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!searchInput.contains(e.target) && !searchDropdown.contains(e.target)) {
            hideSearchDropdown();
        }
    });

    // Theatre navigation
    if (theatresNavLink) {
        theatresNavLink.addEventListener('click', function(e) {
            e.preventDefault();
            openCityModal();
        });
    }

    // City selection
    document.querySelectorAll('.city-card').forEach(card => {
        card.addEventListener('click', function() {
            selectedCity = this.dataset.city;
            openTheatreModal();
        });
    });

    // Theatre selection
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('show-time')) {
            const theatreCard = e.target.closest('.theatre-card');
            selectedTheatre = theatreCard.querySelector('.theatre-name').textContent;
            currentMovie = e.target.closest('.movie-item').querySelector('.movie-title').textContent;
            closeAllModals();
            openSeatModal();
        }
    });

    // Seat selection
    document.querySelectorAll('.seat.available, .seat.premium.available, .seat.vip.available').forEach(seat => {
        seat.addEventListener('click', toggleSeatSelection);
    });

    // Navigation buttons
    if (proceedToPaymentBtn) {
        proceedToPaymentBtn.addEventListener('click', openPaymentModal);
    }

    if (backToSeatsBtn) {
        backToSeatsBtn.addEventListener('click', backToSeatSelection);
    }

    if (payNowBtn) {
        payNowBtn.addEventListener('click', processPayment);
    }

    if (bookingsList) {
        bookingsList.addEventListener('click', handleBookingListClick);
    }

    if (paymentBackBtn) {
        paymentBackBtn.addEventListener('click', backToSeatSelection);
    }

    if (cancelBookingBtn) {
        cancelBookingBtn.addEventListener('click', cancelBooking);
    }

    // Payment method selection
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.addEventListener('change', togglePaymentDetails);
    });

    // Movie result selection
    document.querySelectorAll('.movie-result').forEach(result => {
        result.addEventListener('click', function() {
            currentMovie = this.querySelector('h4').textContent;
            closeAllModals();
            openSeatModal();
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === seatModal || event.target === paymentModal ||
            event.target === confirmationModal || event.target === searchModal ||
            event.target === cityModal || event.target === theatreModal) {
            closeAllModals();
        }
    });

    loadBookingsFromStorage();
    updateBookingsVisibility();

    // Navigation
    initializeNavigation();
}

// Navigation functionality
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);

            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Update active nav link on scroll
    window.addEventListener('scroll', function() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= sectionTop - sectionHeight / 3) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').substring(1) === current) {
                link.classList.add('active');
            }
        });
    });
}

// Modal functions
function openSeatModal() {
    seatModal.classList.add('show');
    startTimer();
    updateModalContent();
}

function openPaymentModal() {
    if (selectedSeats.length === 0) {
        alert('Please select at least one seat.');
        return;
    }

    seatModal.classList.remove('show');
    paymentModal.classList.add('show');
    updatePaymentSummary();
}

function openConfirmationModal() {
    paymentModal.classList.remove('show');
    confirmationModal.classList.add('show');
    updateConfirmationDetails();
}

function openSearchModal() {
    searchModal.classList.add('show');
}

function openCityModal() {
    cityModal.classList.add('show');
}

function openTheatreModal() {
    const cityName = selectedCity.charAt(0).toUpperCase() + selectedCity.slice(1);
    document.getElementById('selectedCity').textContent = cityName;
    populateTheatres();
    cityModal.classList.remove('show');
    theatreModal.classList.add('show');
}

function closeAllModals() {
    seatModal.classList.remove('show');
    paymentModal.classList.remove('show');
    confirmationModal.classList.remove('show');
    searchModal.classList.remove('show');
    cityModal.classList.remove('show');
    theatreModal.classList.remove('show');
    clearInterval(seatTimer);
    resetSeatSelection();
}

// Search functionality
function handleSearchInput() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (searchTerm.length > 0) {
        showSearchSuggestions(searchTerm);
    } else {
        hideSearchDropdown();
    }
}

function showSearchDropdown() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (searchTerm.length > 0) {
        showSearchSuggestions(searchTerm);
    } else {
        showAllMovies();
    }
}

function hideSearchDropdown() {
    setTimeout(() => {
        searchDropdown.classList.remove('show');
    }, 150);
}

function showSearchSuggestions(searchTerm) {
    const filteredMovies = moviesData.filter(movie =>
        movie.title.toLowerCase().includes(searchTerm) ||
        movie.genre.toLowerCase().includes(searchTerm)
    );

    displaySearchResults(filteredMovies);
}

function showAllMovies() {
    displaySearchResults(moviesData.slice(0, 8)); // Show first 8 movies
}

function displaySearchResults(movies) {
    searchDropdown.innerHTML = '';

    if (movies.length === 0) {
        searchDropdown.innerHTML = '<div class="search-item"><h4>No movies found</h4></div>';
    } else {
        movies.forEach(movie => {
            const item = document.createElement('div');
            item.className = 'search-item';
            item.innerHTML = `
                <h4>${movie.title}</h4>
                <p>${movie.genre} • ${movie.duration} • ★ ${movie.rating}</p>
            `;
        item.addEventListener('mousedown', () => {
            searchInput.value = movie.title;
            currentMovie = movie.title;
            hideSearchDropdown();

            const movieCards = document.querySelectorAll('.movie-card h3');
            movieCards.forEach(card => {
                if (card.textContent.toLowerCase().includes(movie.title.toLowerCase())) {
                    card.closest('.movie-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            });

            openSeatModal();
        });
        searchDropdown.appendChild(item);
    });
    }

    searchDropdown.classList.add('show');
}

function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    if (searchTerm === '') {
        showAllMovies();
        return;
    }

    // Search for specific movies in the dropdown
    const filteredMovies = moviesData.filter(movie =>
        movie.title.toLowerCase().includes(searchTerm) ||
        movie.genre.toLowerCase().includes(searchTerm)
    );

    if (filteredMovies.length > 0) {
        displaySearchResults(filteredMovies);
    } else {
        // If no matches, show all movies
        showAllMovies();
        alert('No movies found matching your search. Showing all available movies.');
    }
}

// Theatre selection functions
function populateTheatres() {
    const theatresList = document.getElementById('theatresList');
    theatresList.innerHTML = '';

    const cityTheatres = theatresData[selectedCity] || [];

    cityTheatres.forEach(theatre => {
        const theatreCard = document.createElement('div');
        theatreCard.className = 'theatre-card';

        theatreCard.innerHTML = `
            <div class="theatre-header">
                <div class="theatre-name">${theatre.name}</div>
                <div class="theatre-rating">★ ${theatre.rating}</div>
            </div>
            <div class="theatre-details">
                <div class="theatre-info">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${theatre.location}</span>
                </div>
                <div class="theatre-info">
                    <i class="fas fa-film"></i>
                    <span>${theatre.screens} Screens</span>
                </div>
            </div>
            <div class="theatre-movies">
                ${theatre.movies.map(movie => `
                    <div class="movie-item">
                        <div class="movie-title">${movie}</div>
                        <div class="movie-shows">
                            <span class="show-time">10:00 AM</span>
                            <span class="show-time">2:30 PM</span>
                            <span class="show-time">7:00 PM</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        theatresList.appendChild(theatreCard);
    });
}

// Navigation functions
function backToSeatSelection() {
    paymentModal.classList.remove('show');
    seatModal.classList.add('show');
    // Restart timer if needed
    if (timeLeft <= 0) {
        timeLeft = 300;
        startTimer();
    }
}

function cancelBooking() {
    if (confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
        if (lastBookingId) {
            removeBookingFromStorage(lastBookingId);
            if (bookingsList) {
                const bookingCard = bookingsList.querySelector(`[data-booking-id="${lastBookingId}"]`);
                if (bookingCard) {
                    bookingCard.remove();
                }
            }
            lastBookingId = '';
            updateBookingsVisibility();
        }
        closeAllModals();
        showNotification('Booking cancelled successfully.', 'error');
        // Reset all selections
        selectedSeats = [];
        selectedCity = '';
        selectedTheatre = '';
        currentMovie = '';
    }
}

function handleBookingListClick(event) {
    const cancelBtn = event.target.closest('.btn-danger');
    if (!cancelBtn) return;

    const bookingCard = cancelBtn.closest('.booking-card');
    if (!bookingCard) return;

    const bookingId = bookingCard.dataset.bookingId;
    if (!bookingId) return;

    if (confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
        bookingCard.remove();
        removeBookingFromStorage(bookingId);
        updateBookingsVisibility();
        showNotification('Booking cancelled successfully.', 'error');
    }
}

function updateBookingsVisibility() {
    if (!bookingsList || !noBookingsEl) return;

    const hasBookings = bookingsList.querySelectorAll('.booking-card').length > 0;
    bookingsList.style.display = hasBookings ? 'flex' : 'none';
    noBookingsEl.style.display = hasBookings ? 'none' : 'block';
}

function loadBookingsFromStorage() {
    if (!bookingsList) return;

    const stored = localStorage.getItem(BOOKING_STORAGE_KEY);
    if (!stored) return;

    try {
        bookings = JSON.parse(stored) || [];
    } catch (error) {
        bookings = [];
    }

    bookings.forEach(booking => appendBookingCard(booking));
}

function saveBookingsToStorage() {
    if (!window.localStorage) return;
    localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(bookings));
}

function removeBookingFromStorage(bookingId) {
    bookings = bookings.filter(booking => booking.id !== bookingId);
    saveBookingsToStorage();
}

function appendBookingCard(booking) {
    if (!bookingsList) return;

    const bookingCardHTML = `
        <div class="booking-card" data-booking-id="${booking.id}">
            <div class="booking-header">
                <h3>${booking.movie}</h3>
                <span class="booking-status confirmed">Confirmed</span>
            </div>
            <div class="booking-details">
                <p><strong>Show Time:</strong> ${booking.showTime}</p>
                <p><strong>Theatre:</strong> ${booking.theatre}</p>
                <p><strong>Seats:</strong> ${booking.seats}</p>
                <p><strong>Booking ID:</strong> ${booking.id}</p>
            </div>
            <div class="booking-actions">
                <button class="btn-secondary">Download Ticket</button>
                <button class="btn-danger">Cancel Booking</button>
            </div>
        </div>
    `;

    bookingsList.insertAdjacentHTML('beforeend', bookingCardHTML);
    updateBookingsVisibility();
}

function saveBooking() {
    const bookingId = `BK${Date.now().toString().slice(-6)}`;
    lastBookingId = bookingId;

    const booking = {
        id: bookingId,
        movie: currentMovie || 'Avengers: Endgame',
        showTime: '7:00 PM, April 20, 2024',
        theatre: selectedTheatre || 'Cinema City, Downtown',
        seats: selectedSeats.join(', ') || 'A1, A2, B3',
        amount: totalAmountEl.textContent.replace(/\$/g, '')
    };

    bookings.push(booking);
    saveBookingsToStorage();
    appendBookingCard(booking);
}

// Update modal content functions
function updateModalContent() {
    const modalTitle = seatModal.querySelector('.modal-header h3');
    if (currentMovie) {
        modalTitle.textContent = `Select Seats for ${currentMovie}`;
    }
    if (selectedTheatre) {
        modalTitle.textContent += ` at ${selectedTheatre}`;
    }
}

function updatePaymentSummary() {
    const movieEl = paymentModal.querySelector('.order-value.order-movie');
    const showTimeEl = paymentModal.querySelector('.order-value.order-time');
    const seatsEl = paymentModal.querySelector('.order-value.order-seats');
    const amountEl = paymentModal.querySelector('.order-value.order-amount');

    if (movieEl) movieEl.textContent = currentMovie || 'Avengers: Endgame';
    if (showTimeEl) showTimeEl.textContent = '7:00 PM';
    if (seatsEl) seatsEl.textContent = selectedSeats.join(', ') || 'A1, A2, B3';
    if (amountEl) amountEl.textContent = totalAmountEl.textContent.replace(/\$/g, '');
}

function updateConfirmationDetails() {
    const bookingIdEl = confirmationModal.querySelector('.confirmation-value.booking-id');
    const movieEl = confirmationModal.querySelector('.confirmation-value.movie');
    const showTimeEl = confirmationModal.querySelector('.confirmation-value.show-time');
    const seatsEl = confirmationModal.querySelector('.confirmation-value.seats');
    const theatreEl = confirmationModal.querySelector('.confirmation-value.theatre');
    const amountEl = confirmationModal.querySelector('.confirmation-value.total-paid');

    if (bookingIdEl) bookingIdEl.textContent = `BK${Date.now().toString().slice(-6)}`;
    if (movieEl) movieEl.textContent = currentMovie || 'Avengers: Endgame';
    if (showTimeEl) showTimeEl.textContent = '7:00 PM, April 20, 2024';
    if (seatsEl) seatsEl.textContent = selectedSeats.join(', ') || 'A1, A2, B3';
    if (theatreEl) theatreEl.textContent = selectedTheatre || 'Cinema City, Downtown';
    if (amountEl) amountEl.textContent = totalAmountEl.textContent.replace(/\$/g, '');
}

// Seat selection functionality
function toggleSeatSelection(event) {
    const seat = event.target;
    const seatId = seat.getAttribute('data-seat');

    if (seat.classList.contains('selected')) {
        // Deselect seat
        seat.classList.remove('selected');
        selectedSeats = selectedSeats.filter(id => id !== seatId);
    } else {
        // Select seat
        seat.classList.add('selected');
        selectedSeats.push(seatId);
    }

    updateBookingSummary();
}

function updateBookingSummary() {
    if (selectedSeats.length === 0) {
        selectedSeatsEl.textContent = 'None';
        totalAmountEl.textContent = '0';
        return;
    }

    selectedSeatsEl.textContent = selectedSeats.join(', ');

    // Calculate total amount based on seat types
    let totalAmount = 0;
    selectedSeats.forEach(seatId => {
        const seatElement = document.querySelector(`[data-seat="${seatId}"]`);
        if (seatElement.classList.contains('vip')) {
            totalAmount += seatPrices.vip;
        } else if (seatElement.classList.contains('premium')) {
            totalAmount += seatPrices.premium;
        } else {
            totalAmount += seatPrices.regular;
        }
    });

    totalAmountEl.textContent = `$${totalAmount}`;
}

function resetSeatSelection() {
    document.querySelectorAll('.seat.selected').forEach(seat => {
        seat.classList.remove('selected');
    });
    selectedSeats = [];
    updateBookingSummary();
}

// Timer functionality
function startTimer() {
    timeLeft = 300; // Reset to 5 minutes
    updateTimerDisplay();

    seatTimer = setInterval(function() {
        timeLeft--;
        updateTimerDisplay();

        if (timeLeft <= 0) {
            clearInterval(seatTimer);
            alert('Time expired! Your seat selection has been reset.');
            closeAllModals();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Payment functionality
function togglePaymentDetails() {
    const cardDetails = document.getElementById('cardDetails');
    const selectedPayment = document.querySelector('input[name="payment"]:checked').value;

    if (selectedPayment === 'card') {
        cardDetails.style.display = 'block';
    } else {
        cardDetails.style.display = 'none';
    }
}

function processPayment() {
    // Basic form validation
    const selectedPayment = document.querySelector('input[name="payment"]:checked').value;

    if (selectedPayment === 'card') {
        const cardNumber = document.getElementById('cardNumber').value;
        const expiry = document.getElementById('expiry').value;
        const cvv = document.getElementById('cvv').value;
        const cardName = document.getElementById('cardName').value;

        if (!cardNumber || !expiry || !cvv || !cardName) {
            alert('Please fill in all card details.');
            return;
        }

        // Basic card number validation
        if (cardNumber.replace(/\s/g, '').length < 13) {
            alert('Please enter a valid card number.');
            return;
        }
    }

    // Simulate payment processing
    const payButton = document.querySelector('#paymentModal .btn-primary');
    payButton.textContent = 'Processing...';
    payButton.disabled = true;

    setTimeout(function() {
        payButton.textContent = 'Payment Successful!';
        saveBooking();
        setTimeout(function() {
            openConfirmationModal();
            payButton.textContent = 'Pay Now';
            payButton.disabled = false;
        }, 1000);
    }, 2000);
}

// Utility functions
function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    // Add to page
    document.body.appendChild(notification);

    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);

    // Hide and remove notification
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add notification styles dynamically
const notificationStyles = `
    .notification {
        position: fixed;
        top: 100px;
        right: 20px;
        background: #27ae60;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 5px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 3000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 300px;
    }

    .notification.show {
        transform: translateX(0);
    }

    .notification.error {
        background: #e74c3c;
    }

    .notification.warning {
        background: #f39c12;
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// Movie filtering functionality
function initializeFilters() {
    const genreFilter = document.querySelector('.filter-select:nth-child(1)');
    const languageFilter = document.querySelector('.filter-select:nth-child(2)');
    const sortButtons = document.querySelectorAll('.sort-btn');

    // Genre filtering
    genreFilter.addEventListener('change', function() {
        filterMovies();
    });

    // Language filtering
    languageFilter.addEventListener('change', function() {
        filterMovies();
    });

    // Sorting
    sortButtons.forEach(button => {
        button.addEventListener('click', function() {
            sortButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            sortMovies(this.textContent.toLowerCase());
        });
    });
}

function filterMovies() {
    const genreFilter = document.querySelector('.filter-select:nth-child(1)').value;
    const languageFilter = document.querySelector('.filter-select:nth-child(2)').value;
    const movies = document.querySelectorAll('.movie-card');

    movies.forEach(movie => {
        const genre = movie.querySelector('.genre').textContent.toLowerCase();
        const shouldShow = (genreFilter === 'All Genres' || genre.includes(genreFilter.toLowerCase())) &&
                          (languageFilter === 'All Languages' || true); // Simplified for demo

        movie.style.display = shouldShow ? 'block' : 'none';
    });
}

function sortMovies(criteria) {
    const moviesGrid = document.querySelector('.movies-grid');
    const movies = Array.from(document.querySelectorAll('.movie-card'));

    movies.sort((a, b) => {
        if (criteria === 'rating') {
            const ratingA = parseFloat(a.querySelector('.movie-rating').textContent);
            const ratingB = parseFloat(b.querySelector('.movie-rating').textContent);
            return ratingB - ratingA;
        } else if (criteria === 'release date') {
            // Simplified sorting - in real app, would use actual dates
            return Math.random() - 0.5;
        } else if (criteria === 'popularity') {
            // Simplified sorting - in real app, would use popularity metrics
            return Math.random() - 0.5;
        }
        return 0;
    });

    movies.forEach(movie => moviesGrid.appendChild(movie));
}

// Responsive navigation
function initializeMobileNav() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    hamburger.addEventListener('click', function() {
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });
}

// Add mobile nav styles dynamically
const mobileNavStyles = `
    @media (max-width: 768px) {
        .nav-menu {
            position: fixed;
            top: 100%;
            left: -100%;
            width: 100%;
            height: calc(100vh - 80px);
            background: #1a1a2e;
            flex-direction: column;
            justify-content: flex-start;
            align-items: center;
            padding-top: 2rem;
            transition: left 0.3s ease;
        }

        .nav-menu.active {
            left: 0;
        }

        .hamburger.active span:nth-child(1) {
            transform: rotate(-45deg) translate(-5px, 6px);
        }

        .hamburger.active span:nth-child(2) {
            opacity: 0;
        }

        .hamburger.active span:nth-child(3) {
            transform: rotate(45deg) translate(-5px, -6px);
        }
    }
`;

const mobileStyleSheet = document.createElement('style');
mobileStyleSheet.textContent = mobileNavStyles;
document.head.appendChild(mobileStyleSheet);

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Initialize all functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    initializeFilters();
    initializeMobileNav();
    updateTimerDisplay();
});