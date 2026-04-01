// Hide Loader when page loads
window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
        }, 800);
    }, 1500);
});

// -- Ambient Mouse Glow Logic --
const mouseGlow = document.getElementById('mouse-glow');
const interactables = document.querySelectorAll('a, button, .interactive-element');

window.addEventListener('mousemove', (e) => {
    if(!mouseGlow) return;
    const posX = e.clientX;
    const posY = e.clientY;

    mouseGlow.animate({
        left: `${posX}px`,
        top: `${posY}px`
    }, { duration: 3000, fill: "forwards" }); // Smooth delayed trailing
});

interactables.forEach(el => {
    el.addEventListener('mouseover', () => {
        document.body.classList.add('mouse-interact');
    });
    el.addEventListener('mouseleave', () => {
        document.body.classList.remove('mouse-interact');
    });
});

// -- Scroll Events --
const backToTopBtn = document.getElementById('back-to-top');
const scrollProgress = document.getElementById('scroll-progress');
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.sidebar-nav a');

window.addEventListener('scroll', () => {
    // 1. Scroll Progress Bar
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    if(scrollProgress) {
        scrollProgress.style.width = scrolled + "%";
    }

    // 2. Back to Top visibility
    if(window.scrollY > 400) {
        backToTopBtn.classList.add('show');
    } else {
        backToTopBtn.classList.remove('show');
    }

    // 3. Active Nav Link Highlighting
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= sectionTop - 300) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').includes(current)) {
            link.classList.add('active');
        }
    });
});

// Back to Top functionality
backToTopBtn.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// -- Mobile Menu Toggle --
const hamburger = document.querySelector('.hamburger');
const sidebar = document.getElementById('sidebar');

hamburger.addEventListener('click', () => {
    sidebar.classList.toggle('open');
});

// Close sidebar when clicking a link on mobile
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if(window.innerWidth <= 850) {
            sidebar.classList.remove('open');
        }
    });
});

// -- Number Counter Animation (Observer) --
const counters = document.querySelectorAll('.counter');
const speed = 200; // The lower the slower

const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const counter = entry.target;
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const inc = target / speed;

                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 20);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
            observer.unobserve(counter); // only animate once
        }
    });
}, { threshold: 0.5 });

counters.forEach(counter => {
    counterObserver.observe(counter);
});

// -- Initialize Typed.js --
const typed = new Typed('.typed', {
    strings: ['أنظمة ذكاء اصطناعي', 'لوحات تحكم معقدة', 'أتمتة للشركات', 'بوتات تيليجرام تفاعلية', 'تطبيقات Flutter مذهلة'],
    typeSpeed: 60,
    backSpeed: 30,
    backDelay: 2000,
    loop: true,
    showCursor: true,
    cursorChar: '█',
});

// -- Initialize Vanilla-Tilt (3D effect) -- 
// Elements with data-tilt already apply automatically if lib is loaded,
// but we explicitly init them for mobile disabling
VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
    max: 15,
    speed: 400,
    glare: true,
    "max-glare": 0.2,
});

// Disable tilt on mobile for better performance
if (window.innerWidth <= 768) {
    const tiltElements = document.querySelectorAll("[data-tilt]");
    tiltElements.forEach(el => {
        if(el.vanillaTilt) el.vanillaTilt.destroy();
    });
}

// -- Initialize AOS (Animate on Scroll) --
AOS.init({
    duration: 1000,
    easing: 'ease-in-out-cubic',
    offset: 100,
    once: true, // run once for better performance
    mirror: false
});
