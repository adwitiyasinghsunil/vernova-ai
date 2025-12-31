 document.addEventListener('DOMContentLoaded', () => {
          
            const canvas = document.getElementById('starCanvas');
            const ctx = canvas.getContext('2d');
            let width, height;
            let stars = [];

            const resize = () => {
                width = window.innerWidth;
                height = window.innerHeight;
                canvas.width = width;
                canvas.height = height;
            };
            
            window.addEventListener('resize', resize);
            resize();

            class Star {
                constructor() {
                    this.reset();
                    this.y = Math.random() * height; 
                }
                reset() {
                    this.x = Math.random() * width;
                    this.y = height + Math.random() * 100;
                    this.size = Math.random() * 2;
                    this.speed = Math.random() * 0.8 + 0.2; 
                    this.alpha = Math.random();
                    this.alphaChange = (Math.random() * 0.03) - 0.015;
                }
                update() {
                    this.y -= this.speed;
                    this.alpha += this.alphaChange;
                    if (this.alpha <= 0.05 || this.alpha >= 0.9) {
                        this.alphaChange = -this.alphaChange;
                    }
                    if (this.y < -10) this.reset();
                }
                draw() {
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                    // Slight red tint in the stars for "Warning" feel
                    ctx.fillStyle = `rgba(255, ${200 + Math.random()*55}, ${200 + Math.random()*55}, ${this.alpha})`;
                    ctx.fill();
                }
            }

            for (let i = 0; i < 100; i++) stars.push(new Star());

            const animateStars = () => {
                ctx.clearRect(0, 0, width, height);
                // Darker, reddish vignette
                const gradient = ctx.createRadialGradient(width/2, height/2, width/4, width/2, height/2, width);
                gradient.addColorStop(0, '#0a0000'); // Very dark red-black center
                gradient.addColorStop(1, '#000000');
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, width, height);
                
                stars.forEach(star => {
                    star.update();
                    star.draw();
                });
                requestAnimationFrame(animateStars);
            };
            animateStars();


            // --- GSAP Animations ---
            
          
            const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
            
            tl.from("#errorTitle", {
                y: 50,
                opacity: 0,
                duration: 1,
                delay: 0.2,
                onComplete: startGlitchEffect 
            })
            .to(".error-subtext", {
                y: 0,
                opacity: 1,
                duration: 0.8
            }, "-=0.5")
            .to(".magnetic-btn", {
                y: 0,
                opacity: 1,
                duration: 0.8
            }, "-=0.6");

            // 2. Glitch Effect Logic
            function startGlitchEffect() {
                const title = document.getElementById('errorTitle');
                const originalText = "404";
                const chars = "!@#$%^&*()<>?/";
                
                // Random glitch trigger
                setInterval(() => {
                    if(Math.random() > 0.8) { 
                        
                     
                        gsap.to(title, {
                            skewX: Math.random() * 20 - 10,
                            duration: 0.1,
                            yoyo: true,
                            repeat: 3,
                            onComplete: () => gsap.set(title, { skewX: 0 })
                        });

                       
                        let scrambled = "";
                        for(let i=0; i<3; i++) scrambled += chars[Math.floor(Math.random() * chars.length)];
                        title.innerText = scrambled;

                        setTimeout(() => {
                            title.innerText = originalText;
                        }, 150);
                    }
                }, 1000);
            }

            
            const btn = document.getElementById('goBackBtn');
            
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
               
                gsap.to(btn, {
                    x: x * 0.3,
                    y: y * 0.3,
                    duration: 0.3,
                    ease: "power2.out"
                });
            });

            btn.addEventListener('mouseleave', () => {
             
                gsap.to(btn, {
                    x: 0,
                    y: 0,
                    duration: 0.6,
                    ease: "elastic.out(1, 0.5)"
                });
            });

            btn.addEventListener('click', () => {
                
                gsap.to("body", {
                    opacity: 0,
                    duration: 0.5,
                    onComplete: () => {
                        if (document.referrer) {
                            window.history.back();
                        } else {
                            window.location.href = 'index.html'; 
                        }
                    }
                });
            });
        });