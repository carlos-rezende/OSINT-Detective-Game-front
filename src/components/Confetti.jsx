import { useEffect, useRef } from 'react';

const COLORS = ['#00ff88', '#00d4ff', '#ff4757', '#a855f7', '#ffd93d'];

function createParticle(canvas) {
  return {
    x: Math.random() * canvas.width,
    y: -10,
    vx: (Math.random() - 0.5) * 8,
    vy: Math.random() * 4 + 6,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: Math.random() * 6 + 4,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 20
  };
}

export function Confetti({ active, onComplete, duration = 2500 }) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const frameRef = useRef();

  useEffect(() => {
    if (!active || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    particlesRef.current = Array.from({ length: 80 }, () => createParticle(canvas));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let allDone = true;
      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
        p.rotation += p.rotationSpeed;
        if (p.y < canvas.height + 20) allDone = false;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      });
      if (!allDone) frameRef.current = requestAnimationFrame(animate);
      else onComplete?.();
    };
    animate();
    const t = setTimeout(onComplete, duration);
    return () => {
      cancelAnimationFrame(frameRef.current);
      clearTimeout(t);
    };
  }, [active, duration, onComplete]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[99] pointer-events-none"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
