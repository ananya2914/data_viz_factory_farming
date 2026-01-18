// Landing page interactions with creative animations

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all animations and interactions
    initializeAnimations();
    initializeStatCounters();
    initializeCardEffects();
    initializeParallax();
});

// Staggered reveal animations on scroll
function initializeAnimations() {
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -10% 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Trigger stat animations when stats section becomes visible
                if (entry.target.classList.contains('stats-section')) {
                    animateAllStats();
                }
            }
        });
    }, observerOptions);
    
    // Observe sections for animation
    const sections = document.querySelectorAll('.intro-section, .stats-section, .narrative-section, .choice-section');
    sections.forEach(section => observer.observe(section));
}

// Animated stat counters
function initializeStatCounters() {
    const statCards = document.querySelectorAll('.stat-card');
    const statObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const statNumber = entry.target.querySelector('.stat-number');
                if (statNumber && !statNumber.classList.contains('animated')) {
                    setTimeout(() => {
                        animateStatNumber(statNumber);
                    }, Math.random() * 300); // Stagger the animations
                }
                statObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statCards.forEach(card => statObserver.observe(card));
}

function animateAllStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach((stat, index) => {
        if (!stat.classList.contains('animated')) {
            setTimeout(() => {
                animateStatNumber(stat);
            }, index * 100);
        }
    });
}

function animateStatNumber(element) {
    element.classList.add('animated');
    const originalText = element.getAttribute('data-number') || element.textContent;
    const hasPlus = originalText.includes('+');
    const hasPercent = originalText.includes('%');
    const hasDollar = originalText.includes('$');
    const hasT = originalText.includes('T');
    const hasB = originalText.includes('B');
    
    // Extract number
    let targetNumber = parseFloat(originalText.replace(/[^0-9.]/g, ''));
    if (isNaN(targetNumber)) return;
    
    // Animation parameters
    const duration = 1500;
    const fps = 60;
    const totalFrames = (duration / 1000) * fps;
    let currentFrame = 0;
    
    // Easing function
    const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
    
    const timer = setInterval(() => {
        currentFrame++;
        const progress = currentFrame / totalFrames;
        const easedProgress = easeOutCubic(progress);
        const currentValue = targetNumber * easedProgress;
        
        // Format display value
        let displayValue;
        if (targetNumber >= 10) {
            displayValue = Math.floor(currentValue).toString();
        } else {
            displayValue = currentValue.toFixed(1);
        }
        
        // Add prefixes and suffixes
        if (hasDollar && hasT) {
            displayValue = '$' + displayValue + 'T';
        } else if (hasB && hasPlus) {
            displayValue = displayValue + 'B+';
        } else if (hasPercent) {
            displayValue = displayValue + '%';
        }
        
        element.textContent = displayValue;
        
        if (currentFrame >= totalFrames) {
            clearInterval(timer);
            element.textContent = originalText;
        }
    }, 1000 / fps);
}

// Enhanced card hover effects
function initializeCardEffects() {
    const storyCards = document.querySelectorAll('.story-card');
    
    storyCards.forEach(card => {
        // Mouse move parallax effect on cards
        card.addEventListener('mousemove', function(e) {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const deltaX = (x - centerX) / centerX;
            const deltaY = (y - centerY) / centerY;
            
            const corners = card.querySelectorAll('.card-corner');
            corners.forEach(corner => {
                const maxMove = 4;
                const moveX = deltaX * maxMove;
                const moveY = deltaY * maxMove;
                corner.style.transform = `translate(${moveX}px, ${moveY}px)`;
            });
        });
        
        card.addEventListener('mouseleave', function() {
            const corners = card.querySelectorAll('.card-corner');
            corners.forEach(corner => {
                corner.style.transform = 'translate(0, 0)';
            });
        });
        
        // Glitch effect on hover
        card.addEventListener('mouseenter', function() {
            const title = card.querySelector('.card-title');
            if (title) {
                title.style.transform = 'translateX(2px)';
                setTimeout(() => {
                    title.style.transform = 'translateX(-1px)';
                    setTimeout(() => {
                        title.style.transform = 'translateX(0)';
                    }, 50);
                }, 50);
            }
        });
    });
}

// Parallax scrolling effects
function initializeParallax() {
    const floatingShapes = document.querySelectorAll('.floating-shape');
    const hero = document.querySelector('.hero');
    
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        
        // Hero parallax
        if (hero && scrolled < window.innerHeight) {
            hero.style.transform = `translateY(${scrolled * 0.3}px)`;
        }
        
        // Floating shapes parallax (different speeds)
        floatingShapes.forEach((shape, index) => {
            const speed = 0.1 + (index * 0.05);
            shape.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });
}

// Cursor trail effect
let lastX = 0;
let lastY = 0;
let cursorTimeout;

document.addEventListener('mousemove', function(e) {
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Only create trail if mouse is moving fast enough
    if (distance > 50) {
        createCursorTrail(e.clientX, e.clientY);
    }
    
    lastX = e.clientX;
    lastY = e.clientY;
});

function createCursorTrail(x, y) {
    const trail = document.createElement('div');
    trail.className = 'cursor-trail';
    trail.style.cssText = `
        position: fixed;
        left: ${x}px;
        top: ${y}px;
        width: 4px;
        height: 4px;
        background: rgba(255, 51, 102, 0.3);
        border-radius: 50%;
        pointer-events: none;
        z-index: 9998;
        animation: trailFade 0.8s ease-out forwards;
    `;
    
    document.body.appendChild(trail);
    
    setTimeout(() => {
        trail.remove();
    }, 800);
}

// Add trail fade animation dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes trailFade {
        to {
            opacity: 0;
            transform: scale(0);
        }
    }
`;
document.head.appendChild(style);

// Smooth scroll behavior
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

// Add loading state
window.addEventListener('load', function() {
    document.body.classList.add('loaded');
    
    // Trigger entrance animations
    setTimeout(() => {
        const heroContent = document.querySelector('.hero-content');
        if (heroContent) {
            heroContent.style.opacity = '1';
        }
    }, 100);
});