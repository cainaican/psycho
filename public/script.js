// ==========================================
// Scroll Animations (IntersectionObserver)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const fadeElements = document.querySelectorAll('.fade-up');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    fadeElements.forEach(el => observer.observe(el));

    // ==========================================
    // Navbar scroll effect
    // ==========================================
    const nav = document.getElementById('nav');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;
        if (currentScroll > 60) {
            nav.classList.add('nav--scrolled');
        } else {
            nav.classList.remove('nav--scrolled');
        }
        lastScroll = currentScroll;
    });

    // ==========================================
    // Mobile menu
    // ==========================================
    const burger = document.getElementById('burger');
    const navLinks = document.getElementById('navLinks');

    burger.addEventListener('click', () => {
        burger.classList.toggle('active');
        navLinks.classList.toggle('open');
        document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });

    // Close mobile menu on link click
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            burger.classList.remove('active');
            navLinks.classList.remove('open');
            document.body.style.overflow = '';
        });
    });

    // ==========================================
    // Reviews Slider
    // ==========================================
    const track = document.getElementById('reviewsTrack');
    const prevBtn = document.getElementById('reviewsPrev');
    const nextBtn = document.getElementById('reviewsNext');
    const dots = document.querySelectorAll('.reviews__dot');
    const cards = track.querySelectorAll('.reviews__card');
    let currentSlide = 0;
    const totalSlides = cards.length;

    function goToSlide(index) {
        currentSlide = (index + totalSlides) % totalSlides;
        track.style.transform = `translateX(-${currentSlide * 100}%)`;
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });
    }

    prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => goToSlide(i));
    });

    // Auto-play slider
    let autoPlay = setInterval(() => goToSlide(currentSlide + 1), 5000);

    const slider = document.getElementById('reviewsSlider');
    slider.addEventListener('mouseenter', () => clearInterval(autoPlay));
    slider.addEventListener('mouseleave', () => {
        autoPlay = setInterval(() => goToSlide(currentSlide + 1), 5000);
    });

    // ==========================================
    // Contact Form Submission
    // ==========================================
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn__text');
    const btnLoader = submitBtn.querySelector('.btn__loader');
    const formSuccess = document.getElementById('formSuccess');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Clear previous errors
        form.querySelectorAll('.contact__input').forEach(input => {
            input.classList.remove('error');
        });

        // Get values
        const name = document.getElementById('name').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const message = document.getElementById('message').value.trim();

        // Validate
        let hasError = false;

        if (!name) {
            document.getElementById('name').classList.add('error');
            hasError = true;
        }
        if (!phone) {
            document.getElementById('phone').classList.add('error');
            hasError = true;
        }

        if (hasError) return;

        // Show loading
        btnText.hidden = true;
        btnLoader.style.display = 'flex';
        submitBtn.disabled = true;

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, phone, message })
            });

            const data = await response.json();

            if (response.ok) {
                // Show success
                form.style.opacity = '0';
                form.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    form.hidden = true;
                    formSuccess.hidden = false;
                    formSuccess.style.animation = 'fadeIn 0.5s ease forwards';
                }, 300);
            } else {
                alert(data.error || 'Произошла ошибка. Попробуйте позже.');
            }
        } catch (err) {
            alert('Ошибка сети. Проверьте подключение и попробуйте снова.');
        } finally {
            btnText.hidden = false;
            btnLoader.style.display = 'none';
            submitBtn.disabled = false;
        }
    });

    // Input focus animations
    document.querySelectorAll('.contact__input').forEach(input => {
        input.addEventListener('focus', () => {
            input.classList.remove('error');
        });
    });

    // ==========================================
    // Smooth scroll for all anchor links
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
});
