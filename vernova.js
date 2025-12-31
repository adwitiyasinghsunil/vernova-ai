document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("starCanvas");
  const ctx = canvas.getContext("2d");
  const gibberishEl = document.getElementById("gibberish");
  const loader = document.getElementById("loader");

  // --- Star Background Logic ---
  let width, height;
  let stars = [];
  let animationFrameId;

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  };

  window.addEventListener("resize", resize);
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
      this.speed = Math.random() * 0.5 + 0.1;
      this.alpha = Math.random();
      this.alphaChange = Math.random() * 0.02 - 0.01;
    }
    update() {
      this.y -= this.speed;
      this.alpha += this.alphaChange;
      if (this.alpha <= 0.1 || this.alpha >= 1) {
        this.alphaChange = -this.alphaChange;
      }
      if (this.y < -10) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
      ctx.shadowBlur = this.size * 2;
      ctx.shadowColor = "white";
      ctx.fill();
    }
  }

  for (let i = 0; i < 150; i++) stars.push(new Star());

  const animateStars = () => {
    ctx.clearRect(0, 0, width, height);
    const gradient = ctx.createRadialGradient(
      width / 2,
      height / 2,
      width / 4,
      width / 2,
      height / 2,
      width
    );
    gradient.addColorStop(0, "#050505");
    gradient.addColorStop(1, "#000000");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    stars.forEach((star) => {
      star.update();
      star.draw();
    });
    animationFrameId = requestAnimationFrame(animateStars);
  };
  animateStars();

  // --- Loader Animation & Gibberish Logic ---
  let gibberishInterval;
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=[]{}|;:,.<>?";

  const updateGibberish = () => {
    let str = "";
    // Responsive lines: fewer on mobile
    const lines = window.innerWidth < 768 ? 2 : 3;
    const charsPerLine = window.innerWidth < 768 ? 20 : 30;

    for (let l = 0; l < lines; l++) {
      for (let i = 0; i < charsPerLine; i++) {
        str += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      str += "<br/>";
    }
    gibberishEl.innerHTML = str;
  };

  const startGibberish = () => {
    gibberishInterval = setInterval(updateGibberish, 50);
  };

  const stopGibberish = () => {
    clearInterval(gibberishInterval);
    gibberishEl.innerHTML = "";
  };

  // Loader GSAP Timeline
  const loaderTl = gsap.timeline({
    onComplete: () => {
      stopGibberish();
      initMainAnimation();
    },
  });

  // Start the chaos
  loaderTl
    .call(startGibberish)
    .to("#gibberish", {
      opacity: 1,
      duration: 0.5,
    })
    // Let it run for a bit
    .to({}, { duration: 2.0 })

    // Reveal the "Official" text while gibberish is running
    .to(
      ".loader-text",
      {
        opacity: 1,
        y: -10,
        duration: 0.8,
        stagger: 0.2,
        ease: "power2.out",
      },
      "-=1.5"
    )

    // Wait a moment for reading
    .to({}, { duration: 1.5 })

    // Fade out gibberish first
    .to("#gibberish", {
      opacity: 0,
      duration: 0.5,
    })
    // Then fade out credits
    .to(
      ".loader-text",
      {
        y: -30,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
      },
      "-=0.2"
    )

    // Finally hide loader
    .to("#loader", {
      opacity: 0,
      duration: 0.8,
      display: "none",
    });

  // --- Main Site Animation & Interaction ---
  let isHoveringSocial = false;

  function initMainAnimation() {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.to("#bgCircle", {
      strokeDashoffset: 0,
      duration: 2.5,
      ease: "power2.inOut",
    })
      .to(
        ".metallic-letter",
        {
          y: 0,
          rotationX: 0,
          autoAlpha: 1, // Sets opacity: 1 and visibility: inherit
          duration: 1.2,
          stagger: 0.06,
          transformOrigin: "bottom center",
        },
        "-=1.5"
      )
      .to(
        "#bottomLine",
        {
          width: "100%",
          duration: 1.2,
          ease: "expo.out",
        },
        "-=0.6"
      )
      .to(
        ".social-icon",
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: "back.out(1.7)",
        },
        "-=0.2"
      );

    // Mouse Parallax Logic
    window.addEventListener("mousemove", (e) => {
      if (isHoveringSocial) return;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const mouseX = e.clientX;
      const mouseY = e.clientY;

      gsap.to(".circle-ring", {
        x: (mouseX - w / 2) * 0.05,
        y: (mouseY - h / 2) * 0.05,
        duration: 1,
      });
    });

    // Attach interactions to social icons
    document.querySelectorAll(".social-icon").forEach((icon) => {
      icon.addEventListener("mouseenter", handleSocialEnter);
      icon.addEventListener("mouseleave", handleSocialLeave);
    });
  }



  function handleSocialLeave() {
    isHoveringSocial = false;

    // Reset to center
    gsap.to("#circleContainer", {
      x: 0,
      y: 0,
      scale: 1,
      duration: 0.8,
      ease: "elastic.out(1, 0.5)",
    });

    gsap.to(".circle-ring", {
      stroke: "#666",
      strokeWidth: 2,
      duration: 0.6,
    });
  }
});
