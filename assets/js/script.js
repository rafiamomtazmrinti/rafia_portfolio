// 1. CUTE ROBOT PULLS PAGE UP & ENTER WEBSITE
        function flipAndEnter() {
            const preloader = document.getElementById('preloader');
            if (!preloader || preloader.classList.contains('page-lift')) return;
            preloader.classList.add('page-lift');
            setTimeout(() => {
                preloader.remove();
            }, 700);
        }

        // Finish the short brand reveal automatically; a click can always skip it.
        window.addEventListener('load', () => setTimeout(flipAndEnter, 6000));

        // 2. Background Animation Canvas
        const canvas = document.getElementById('bg-canvas');
        const ctx = canvas.getContext('2d');
        let width, height;

        function resizeCanvas() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        const particles = [];
        for (let i = 0; i < 60; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 1
            });
        }

        function animateParticles() {
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = '#997070';
            ctx.strokeStyle = '#997070';
            ctx.lineWidth = 0.5;

            particles.forEach((p, index) => {
                p.x += p.vx;
                p.y += p.vy;

                if(p.x < 0) p.x = width;
                if(p.x > width) p.x = 0;
                if(p.y < 0) p.y = height;
                if(p.y > height) p.y = 0;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();

                for(let j = index + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dx = p.x - p2.x;
                    const dy = p.y - p2.y;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    
                    if(dist < 150) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();
                    }
                }
            });
            requestAnimationFrame(animateParticles);
        }
        animateParticles();

        // 3. Custom Cursor
        const cursorDot = document.querySelector('.cursor-dot');
        const cursorOutline = document.querySelector('.cursor-outline');

        document.addEventListener('mousemove', (e) => {
            cursorDot.style.left = e.clientX + 'px';
            cursorDot.style.top = e.clientY + 'px';
            cursorOutline.style.left = e.clientX + 'px';
            cursorOutline.style.top = e.clientY + 'px';
        });

        // 4. Typing Effect
        const words = ['Frontend Developer', 'Backend Developer', 'Problem Solver'];
        let wordIndex = 0, charIndex = 0, isDeleting = false;
        const typeDelay = 100, eraseDelay = 50, newWordDelay = 2000;

        function typeEffect() {
            const currentWord = words[wordIndex];
            const typeElement = document.getElementById('typing-text');
            if (isDeleting) {
                typeElement.textContent = currentWord.substring(0, charIndex--);
            } else {
                typeElement.textContent = currentWord.substring(0, charIndex++);
            }
            let typeSpeed = isDeleting ? eraseDelay : typeDelay;
            if (!isDeleting && charIndex === currentWord.length) {
                typeSpeed = newWordDelay; isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false; wordIndex = (wordIndex + 1) % words.length; typeSpeed = 500;
            }
            setTimeout(typeEffect, typeSpeed);
        }
        document.addEventListener('DOMContentLoaded', typeEffect);

        // 5. Mobile Menu
        function toggleMenu() {
            document.getElementById('navLinks').classList.toggle('open');
        }
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => document.getElementById('navLinks').classList.remove('open'));
        });

        // 6. Project Filtering
        function filterProjects(category, btnElement) {
            document.querySelectorAll('.filter-tabs button').forEach(btn => btn.classList.remove('active'));
            btnElement.classList.add('active');
            const cards = document.querySelectorAll('.project-card');
            cards.forEach(card => {
                if(category === 'all' || card.classList.contains(category)) {
                    card.style.display = 'block';
                    setTimeout(() => card.style.opacity = '1', 50);
                } else {
                    card.style.display = 'none';
                    card.style.opacity = '0';
                }
            });
        }

        // 7. Animated Counters
        const counters = document.querySelectorAll('.counter');
        const speed = 200;
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if(entry.isIntersecting) {
                    const updateCount = () => {
                        const target = parseInt(entry.target.getAttribute('data-target'));
                        const count = parseInt(entry.target.innerText);
                        const inc = target / speed;
                        if(count < target) {
                            entry.target.innerText = Math.ceil(count + inc);
                            setTimeout(updateCount, 20);
                        } else {
                            entry.target.innerText = target;
                        }
                    };
                    updateCount();
                }
            });
        }, { threshold: 0.5 });
        counters.forEach(counter => counterObserver.observe(counter));

        // 8. Contact Form with Database Integration + Math CAPTCHA
        const contactForm = document.getElementById('contactForm');
        const captchaQuestion = document.getElementById('captchaQuestion');
        const captchaAnswer = document.getElementById('captchaAnswer');
        const captchaToken = document.getElementById('captchaToken');
        const captchaRefresh = document.getElementById('captchaRefresh');

        async function loadCaptcha() {
            captchaQuestion.textContent = 'Loading...';
            captchaAnswer.value = '';
            captchaToken.value = '';
            try {
                const response = await fetch('process.php?captcha=1&_=' + Date.now(), { cache: 'no-store', credentials: 'same-origin' });
                const result = await response.json();
                if (result.status === 'success') {
                    captchaQuestion.textContent = result.question;
                    captchaToken.value = result.token;
                } else {
                    captchaQuestion.textContent = 'Please refresh';
                }
            } catch (error) {
                captchaQuestion.textContent = 'Please refresh';
            }
        }

        captchaRefresh.addEventListener('click', loadCaptcha);
        loadCaptcha();

        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const formData = new FormData(this);
            const toast = document.getElementById('toast');

            try {
                const response = await fetch('process.php', {
                    method: 'POST',
                    body: formData,
                    credentials: 'same-origin'
                });
                const result = await response.json();

                toast.textContent = result.msg;
                toast.className = result.status === 'success' ? 'show' : 'show error';
                setTimeout(() => toast.className = '', 4000);

                if(result.status === 'success') {
                    this.reset();
                    loadCaptcha();
                }
            } catch (error) {
                toast.textContent = 'Network error. Please try again later.';
                toast.className = 'show error';
                setTimeout(() => toast.className = '', 4000);
            }
        });

