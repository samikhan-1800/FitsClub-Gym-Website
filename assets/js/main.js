// Define components to load
const components = [
    { url: 'components/header.html', id: 'header-component' },
    { url: 'components/programs.html', id: 'programs-component' },
    { url: 'components/services.html', id: 'services-component' },
    { url: 'components/shop.html', id: 'shop-component' },
    { url: 'components/contact.html', id: 'contact-component' },
    { url: 'components/footer.html', id: 'footer-component' }
];

const API_BASE_URL = 'http://localhost:5000/api'; // or 127.0.0.1:5000 if that's your backend

// alert('main.js loaded, API_BASE_URL=' + (typeof API_BASE_URL !== 'undefined' ? API_BASE_URL : 'NOT DEFINED'));

// Show loading state
function showLoading() {
    const main = document.querySelector('main');
    if (main) main.style.opacity = '0';
}

// Hide loading state
function hideLoading() {
    const main = document.querySelector('main');
    const preloader = document.querySelector('.preloader');
    
    if (main) main.style.opacity = '1';
    if (preloader) {
        preloader.style.opacity = '0';
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    }
}

// Load a single component
async function loadComponent(component) {
    try {
        const response = await fetch(component.url);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const html = await response.text();
        const element = document.getElementById(component.id);
        if (element) {
            element.innerHTML = html;
            element.style.opacity = '1';
            element.setAttribute('data-aos', 'fade-up');
        }
    } catch (error) {
        console.error(`Error loading ${component.id}:`, error);
        const element = document.getElementById(component.id);
        if (element) {
            element.innerHTML = `<div class="error-message">Failed to load content. Please refresh the page.</div>`;
        }
    }
}

// Initialize navigation
function initializeNavigation() {
    const nav = document.querySelector('.nav');
    const navToggle = document.querySelector('.nav__toggle');
    const navMenu = document.querySelector('.nav__menu');
    const navLinks = document.querySelectorAll('.nav__link');

    // Handle navigation background on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav?.classList.add('active');
        } else {
            nav?.classList.remove('active');
        }
    });

    // Mobile menu toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('show-menu');
            navToggle.setAttribute('aria-expanded', 
                navToggle.getAttribute('aria-expanded') === 'false' ? 'true' : 'false'
            );
        });
    }

    // Close menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu?.classList.remove('show-menu');
            navToggle?.setAttribute('aria-expanded', 'false');
        });
    });
}

// Initialize smooth scroll
function initializeSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// Initialize back to top button
function initializeBackToTop() {
    const backToTop = document.querySelector('.back-to-top');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.scrollY >= 560) {
                backToTop.classList.add('show-scroll');
            } else {
                backToTop.classList.remove('show-scroll');
            }
        });
    }
}

// Main initialization
document.addEventListener('DOMContentLoaded', async () => {
    showLoading();
    
    try {
        // Load all components in parallel
        await Promise.all(components.map(loadComponent));
        
        // Initialize features
        initializeNavigation();
        initializeSmoothScroll();
        initializeBackToTop();
        
        // Initialize AOS
        AOS.init({
            duration: 1000,
            easing: 'ease-in-out',
            once: true,
            mirror: false
        });
        
        // --- EVENT DELEGATION FOR AUTH CHECKS ---
        document.body.addEventListener('click', function(e) {
            // Programs: Join Now
            if (
                e.target.matches('.program__card .btn') &&
                e.target.textContent.trim().toLowerCase().includes('join now')
            ) {
                if (!localStorage.getItem('token')) {
                    e.preventDefault();
                    window.location.href = 'join.html';
                }
            }
            // Services: Learn More
            if (
                e.target.matches('.service__card .btn') &&
                e.target.textContent.trim().toLowerCase().includes('learn more')
            ) {
                if (!localStorage.getItem('token')) {
                    e.preventDefault();
                    window.location.href = 'join.html';
                }
            }
            // Shop: Add to Cart
            if (
                e.target.matches('.shop__card .shop__btn')
            ) {
                if (!localStorage.getItem('token')) {
                    e.preventDefault();
                    alert('Login to buy items');
                    window.location.href = 'join.html';
                }
            }
        });
        // --- END EVENT DELEGATION ---
        
        // Remove direct contactForm event listener and use event delegation for form submission
        document.addEventListener('submit', async function(e) {
            // Check if the submitted form is the contact form
            if (e.target && e.target.id === 'contactForm') {
                e.preventDefault();
                const contactForm = e.target;
                const formData = new FormData(contactForm);
                const data = {
                    name: formData.get('name'),
                    email: formData.get('email'),
                    message: formData.get('message')
                };
                try {
                    const res = await fetch(`${API_BASE_URL}/feedback`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data)
                    });
                    const result = await res.json();
                    if (result.success) {
                        alert('Thank you for your feedback!');
                        contactForm.reset();
                    } else {
                        alert(result.message || 'Error sending feedback');
                    }
                } catch (err) {
                    alert('Error sending feedback');
                }
            }
        });
        
        hideLoading();
    } catch (error) {
        console.error('Initialization error:', error);
        hideLoading();
    }
});

// Intersection Observer for animations
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                observer.unobserve(entry.target);
            }
        });
    });

    document.querySelectorAll('[data-animate]').forEach((element) => {
        observer.observe(element);
    });
}

// Initialize smooth scroll for all pages
window.onload = () => {
    initializeSmoothScroll(); // Always initialize smooth scroll
};

// Mobile Menu Toggle
function initializeComponentFunctions(component) {
    const navToggle = component.querySelector('.nav__toggle');
    const navLinks = component.querySelector('.nav__links');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            navToggle.setAttribute('aria-expanded', navLinks.classList.contains('active'));
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
                navLinks.classList.remove('active');
                navToggle.setAttribute('aria-expanded', 'false');
            }
        });

        // Close menu when clicking on a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }
}

// Make initialization functions available globally
window.initializeComponentFunctions = function(component) {
    if (component.querySelector('.nav')) initializeNavigation();
    if (component.querySelector('.program__card')) initFunctions.programCarousel();
    if (component.querySelector('#contactForm')) initFunctions.contactForm();
    if (component.querySelector('.footer__container')) initFunctions.initializeFooter();
    initializeSmoothScroll(); // Always initialize smooth scroll
};

// Image Slider
function initializeImageSlider() {
    const slider = document.querySelector('.image-slider');
    if (!slider) return;

    const images = slider.querySelectorAll('img');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    let currentIndex = 0;

    function showImage(index) {
        images.forEach(img => img.classList.remove('active'));
        images[index].classList.add('active');
    }

    function nextImage() {
        currentIndex = (currentIndex + 1) % images.length;
        showImage(currentIndex);
    }

    function prevImage() {
        currentIndex = (currentIndex - 1 + images.length) % images.length;
        showImage(currentIndex);
    }

    // Auto slide every 5 seconds
    let autoSlide = setInterval(nextImage, 5000);

    // Reset timer when manually changing slides
    function resetTimer() {
        clearInterval(autoSlide);
        autoSlide = setInterval(nextImage, 5000);
    }

    nextBtn.addEventListener('click', () => {
        nextImage();
        resetTimer();
    });

    prevBtn.addEventListener('click', () => {
        prevImage();
        resetTimer();
    });

    // Pause auto-slide on hover
    slider.addEventListener('mouseenter', () => clearInterval(autoSlide));
    slider.addEventListener('mouseleave', () => {
        autoSlide = setInterval(nextImage, 5000);
    });
}

// Global initialization functions
const initFunctions = {
    initializeAOS: () => {
        AOS.init({
            duration: 1000,
            easing: 'ease-in-out',
            once: true,
            mirror: false
        });
    },
    initializeImageSlider
};

