import React, { useEffect, useRef } from 'react';

const AnimatedBackground = ({
  particleCount = 120,
  baseSpeed = 0.5,
  baseSize = 1.5,
  colors = ['#F05A1E', '#FBBF24', '#EF4444', '#3B82F6', '#8B5CF6'],
  mouseRadius = 150,
  mouseForce = 0.4,
  opacity = 0.35,
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];
    
    // Mouse tracking
    const mouse = { x: null, y: null };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    class Particle {
      constructor() {
        this.reset();
        // Give random initial positions across the canvas
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        // Organic random direction and speed
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * baseSpeed + 0.2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.baseVx = this.vx;
        this.baseVy = this.vy;
        
        this.size = Math.random() * baseSize + 0.5;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        
        this.history = [];
        this.historyLength = Math.floor(Math.random() * 8) + 4; // varied trail lengths
      }

      update() {
        // Mouse repulsion
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < mouseRadius) {
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            // Force diminishes as distance increases
            const force = (mouseRadius - distance) / mouseRadius;
            
            // Repulsion: move away from mouse
            this.vx -= forceDirectionX * force * mouseForce;
            this.vy -= forceDirectionY * force * mouseForce;
          }
        }

        // Spring back to base velocity (organic easing)
        this.vx += (this.baseVx - this.vx) * 0.05;
        this.vy += (this.baseVy - this.vy) * 0.05;

        // Record history for the trail effect
        this.history.push({ x: this.x, y: this.y });
        if (this.history.length > this.historyLength) {
          this.history.shift();
        }

        // Move
        this.x += this.vx;
        this.y += this.vy;

        // Wrap around edges cleanly without drawing a long line across the screen
        let wrapped = false;
        if (this.x < 0) { this.x = canvas.width; wrapped = true; }
        if (this.x > canvas.width) { this.x = 0; wrapped = true; }
        if (this.y < 0) { this.y = canvas.height; wrapped = true; }
        if (this.y > canvas.height) { this.y = 0; wrapped = true; }
        
        if (wrapped) {
          this.history = [];
        }
      }

      draw() {
        if (this.history.length === 0) return;

        ctx.beginPath();
        ctx.moveTo(this.history[0].x, this.history[0].y);
        for (let i = 1; i < this.history.length; i++) {
          ctx.lineTo(this.history[i].x, this.history[i].y);
        }
        ctx.lineTo(this.x, this.y);
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.size;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }

    const initParticles = () => {
      particles = [];
      // Adjust particle count based on screen width for responsive density
      const responsiveCount = Math.floor((canvas.width * canvas.height) / 10000 * (particleCount / 100));
      const finalCount = Math.min(Math.max(responsiveCount, 50), 300); // constrain min/max
      
      for (let i = 0; i < finalCount; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = opacity;

      particles.forEach(particle => {
        particle.update();
        particle.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    // Initialize
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    
    resizeCanvas();
    animate();

    // Cleanup
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, [particleCount, baseSpeed, baseSize, colors, mouseRadius, mouseForce, opacity]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-0"
      style={{ display: 'block' }}
    />
  );
};

export default AnimatedBackground;
