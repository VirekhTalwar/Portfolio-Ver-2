// script.js

// 1. Initialize Lenis Smooth Scroll
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
})

function raf(time) {
    lenis.raf(time)
    requestAnimationFrame(raf)
}
requestAnimationFrame(raf)

// Integrate Lenis with GSAP ScrollTrigger
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time)=>{
  lenis.raf(time * 1000)
})
gsap.ticker.lagSmoothing(0)


// 2. Custom Cursor & Magnetic Buttons
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');

window.addEventListener('mousemove', (e) => {
    const posX = e.clientX;
    const posY = e.clientY;

    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;

    cursorOutline.animate({
        left: `${posX}px`,
        top: `${posY}px`
    }, { duration: 500, fill: "forwards" });
});

const magneticBtns = document.querySelectorAll('.magnetic-btn');

magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const position = btn.getBoundingClientRect();
        const x = e.clientX - position.left - position.width / 2;
        const y = e.clientY - position.top - position.height / 2;
        
        btn.style.transform = `translate(${x * 0.3}px, ${y * 0.5}px)`;
        
        cursorOutline.style.transform = 'translate(-50%, -50%) scale(1.5)';
        cursorOutline.style.backgroundColor = 'rgba(0, 245, 255, 0.1)';
    });

    btn.addEventListener('mouseout', (e) => {
        btn.style.transform = 'translate(0px, 0px)';
        cursorOutline.style.transform = 'translate(-50%, -50%) scale(1)';
        cursorOutline.style.backgroundColor = 'transparent';
    });
});


// 3. Three.js Scene Setup
function initThreeJS() {
    const canvas = document.querySelector('#hero-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    
    // Camera
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Abstract Object (Code Cube / Neural Network visual)
    const geometry = new THREE.IcosahedronGeometry(2, 1);
    const material = new THREE.MeshBasicMaterial({ 
        color: 0x00F5FF, 
        wireframe: true,
        transparent: true,
        opacity: 0.15
    });
    
    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    // Inner Solid Object
    const innerGeometry = new THREE.IcosahedronGeometry(1.5, 0);
    const innerMaterial = new THREE.MeshBasicMaterial({
        color: 0x7C3AED,
        wireframe: true,
        transparent: true,
        opacity: 0.2
    });
    const innerSphere = new THREE.Mesh(innerGeometry, innerMaterial);
    scene.add(innerSphere);

    // Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1000;
    const posArray = new Float32Array(particlesCount * 3);

    for(let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 20;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.02,
        color: 0xffffff,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Mouse Interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);
    });

    // Animation Loop
    const clock = new THREE.Clock();

    const tick = () => {
        const elapsedTime = clock.getElapsedTime();

        // Update objects
        sphere.rotation.y = .1 * elapsedTime;
        sphere.rotation.x = .1 * elapsedTime;

        innerSphere.rotation.y = -.15 * elapsedTime;
        innerSphere.rotation.x = -.15 * elapsedTime;
        
        particlesMesh.rotation.y = -0.05 * elapsedTime;
        particlesMesh.rotation.x = 0.02 * elapsedTime;

        // Easing for smooth mouse tracking
        targetX = mouseX * 0.001;
        targetY = mouseY * 0.001;
        
        sphere.rotation.y += 0.05 * (targetX - sphere.rotation.y);
        sphere.rotation.x += 0.05 * (targetY - sphere.rotation.x);

        // Render
        renderer.render(scene, camera);
        window.requestAnimationFrame(tick);
    }

    tick();

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });

    // Parallax on Scroll
    gsap.to(scene.position, {
        y: -2,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        }
    });
}

// 4. GSAP Animations & Storytelling
function initGSAP() {
    gsap.registerPlugin(ScrollTrigger);

    // SplitType for Text reveals
    const textToSplit = new SplitType('.split-text', { types: 'chars, words' });
    
    // Animate navbar immediately
    gsap.from('.navbar', {
        y: -30,
        opacity: 0,
        duration: 0.5,
        ease: 'power3.out',
        clearProps: 'all'
    });

    // Hero Animations (Snappy Load)
    const tl = gsap.timeline();
    
    tl.from('.hero-greeting', {
        y: 20,
        opacity: 0,
        duration: 0.5,
        ease: 'power3.out'
    })
    .from(textToSplit.chars, {
        y: 60,
        opacity: 0,
        stagger: 0.015,
        duration: 0.7,
        ease: 'back.out(1.5)'
    }, "-=0.3")
    .from('.role-text', {
        y: 30,
        opacity: 0,
        duration: 0.5,
        ease: 'power3.out'
    }, "-=0.5")
    .from('.scroll-indicator', {
        y: 20,
        opacity: 0,
        duration: 0.5,
        ease: 'power3.out'
    }, "-=0.3");

    // Cycling Role Titles
    const roles = ["Software Developer", ".NET Developer", "Backend Engineer", "ASP.NET Core Developer", "Building Reliable Systems"];
    const roleTextElement = document.querySelector('.role-text');
    let currentRoleIndex = 0;

    if(roleTextElement) {
        setInterval(() => {
            gsap.to(roleTextElement, {
                y: -50,
                opacity: 0,
                duration: 0.5,
                ease: 'power2.in',
                onComplete: () => {
                    currentRoleIndex = (currentRoleIndex + 1) % roles.length;
                    roleTextElement.innerText = roles[currentRoleIndex];
                    gsap.fromTo(roleTextElement, 
                        { y: 50, opacity: 0 }, 
                        { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
                    );
                }
            });
        }, 3000);
    }

    // Timeline Animations (Experience & Achievements)
    const timelineContainers = document.querySelectorAll('.timeline-container');
    timelineContainers.forEach(container => {
        const fill = container.querySelector('.timeline-line-fill');
        if(fill) {
            gsap.to(fill, {
                height: '100%',
                ease: 'none',
                scrollTrigger: {
                    trigger: container,
                    start: 'top center',
                    end: 'bottom center',
                    scrub: true
                }
            });
        }
    });

    const timelineItems = document.querySelectorAll('.timeline-item');
    if(timelineItems.length > 0) {
        timelineItems.forEach((item, index) => {
            gsap.to(item, {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: item,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            });
            
            // Dot color change
            const dot = item.querySelector('.timeline-dot');
            if(dot) {
                gsap.to(dot, {
                    backgroundColor: '#00F5FF',
                    scrollTrigger: {
                        trigger: item,
                        start: 'top center',
                        toggleActions: 'play none none reverse'
                    }
                });
            }
        });
    }

    // Section Titles Reveal
    const sectionTitles = document.querySelectorAll('.section-title');
    sectionTitles.forEach(title => {
        gsap.from(title, {
            y: 50,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: title,
                start: 'top 85%'
            }
        });
    });

    // Project Cards Reveal
    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach((card, index) => {
        gsap.from(card, {
            y: 100,
            opacity: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: card,
                start: 'top 80%'
            }
        });

        // Image Parallax
        const img = card.querySelector('.project-image');
        gsap.to(img, {
            yPercent: 20,
            ease: 'none',
            scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true
            }
        });
    });

    // Philosophy Cards Stagger
    gsap.from('.principle-card', {
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.principles-grid',
            start: 'top 80%'
        }
    });

    // Navbar Hide on Scroll Down
    let lastScrollY = window.scrollY;
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
        if(window.scrollY > 100) {
            if(window.scrollY > lastScrollY) {
                // Scrolling down
                navbar.classList.add('nav-hidden');
            } else {
                // Scrolling up
                navbar.classList.remove('nav-hidden');
            }
        } else {
            navbar.classList.remove('nav-hidden');
        }
        lastScrollY = window.scrollY;
    });
}

// 5. Easter Eggs Setup
function initEasterEggs() {
    // Konami Code
    const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let konamiIndex = 0;

    document.addEventListener('keydown', (e) => {
        if (e.key === konamiCode[konamiIndex]) {
            konamiIndex++;
            if (konamiIndex === konamiCode.length) {
                activateKonamiEasterEgg();
                konamiIndex = 0;
            }
        } else {
            konamiIndex = 0;
        }
    });

    function activateKonamiEasterEgg() {
        // Flash primary color
        document.body.style.transition = 'background-color 0.5s';
        document.body.style.backgroundColor = '#00F5FF';
        setTimeout(() => {
            document.body.style.backgroundColor = '#050505';
        }, 500);

        // Alert or cool text
        console.log("Konami Code Activated! Welcome to the Matrix.");
        alert("Developer mode unlocked! Just kidding, but enjoy the portfolio.");
    }

    // Terminal Easter Egg
    const terminalTrigger = document.querySelector('.terminal-trigger');
    const terminalModal = document.getElementById('terminal-modal');
    const terminalClose = document.querySelector('.terminal-close');
    const terminalInput = document.getElementById('terminal-input');
    const terminalBody = document.getElementById('terminal-body');

    if(terminalTrigger && terminalModal) {
        terminalTrigger.addEventListener('click', () => {
            terminalModal.classList.add('active');
            terminalInput.focus();
        });

        terminalClose.addEventListener('click', () => {
            terminalModal.classList.remove('active');
        });

        // Command processing
        terminalInput.addEventListener('keydown', (e) => {
            if(e.key === 'Enter') {
                const command = terminalInput.value.trim().toLowerCase();
                
                // Echo command
                const echoLine = document.createElement('div');
                echoLine.innerHTML = `<span class="prompt">virekh@dev:~$</span> ${command}`;
                terminalBody.insertBefore(echoLine, terminalInput.parentElement);

                // Process command
                processCommand(command);

                terminalInput.value = '';
                terminalBody.scrollTop = terminalBody.scrollHeight;
            }
        });

        function processCommand(cmd) {
            const output = document.createElement('p');
            
            switch(cmd) {
                case 'help':
                    output.innerHTML = "Available commands:<br>- whoami: Display user info<br>- skills: List technical skills<br>- clear: Clear terminal<br>- sudo: ?????";
                    break;
                case 'whoami':
                    output.innerHTML = "Virekh Talwar - Backend Engineer building scalable systems.";
                    break;
                case 'skills':
                    output.innerHTML = "C#, .NET, Clean Architecture, CQRS, MediatR, SQL Server, Docker, Azure.";
                    break;
                case 'sudo':
                    output.innerHTML = "Access denied. This incident will be reported.";
                    output.style.color = "#ef4444";
                    break;
                case 'clear':
                    terminalBody.innerHTML = '';
                    terminalBody.appendChild(terminalInput.parentElement);
                    return;
                case '':
                    return;
                default:
                    output.innerHTML = `Command not found: ${cmd}`;
            }

            terminalBody.insertBefore(output, terminalInput.parentElement);
        }
    }
}

function initMobileMenu() {
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if(mobileMenuToggle && navLinks) {
        mobileMenuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });

        // Close menu when a link is clicked
        const navItems = navLinks.querySelectorAll('a');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }
}

// 6. Initialize App
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initThreeJS();
    initGSAP();
    initEasterEggs();
    initMobileMenu();
});
