import { useEffect, useRef } from 'react';

const EMPTY_SIGNALS = [];

const NetworkField = ({ signals = EMPTY_SIGNALS }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame;
    let width = 0;
    let height = 0;
    let pointer = { x: -1000, y: -1000 };
    let hasSignalGraph = false;
    const particles = [];

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const timestamp = (signal) => {
        const value = Date.parse(signal.created_at);
        return Number.isNaN(value) ? 0 : value;
      };
      const graphSignals = [...signals]
        .sort((a, b) => timestamp(a) - timestamp(b))
        .slice(-80);
      hasSignalGraph = graphSignals.length > 0;
      const count = hasSignalGraph ? graphSignals.length : Math.min(120, Math.max(42, Math.floor(width / 10)));
      particles.length = 0;
      for (let i = 0; i < count; i += 1) {
        const signal = graphSignals[i];
        const confidenceValue = Number(signal?.confidence);
        const confidence = Number.isFinite(confidenceValue)
          ? Math.max(0, Math.min(1, confidenceValue > 1 ? confidenceValue / 100 : confidenceValue))
          : 0.5;
        const signalId = String(signal?.id ?? i);
        const phase = [...signalId].reduce((total, character) => total + character.charCodeAt(0), 0) % 100;
        particles.push({
          x: signal ? width * (0.06 + ((i + 0.5) / count) * 0.88) : Math.random() * width,
          y: signal ? height * (0.46 + Math.sin(i * 0.72 + phase * 0.01) * 0.2) : Math.random() * height,
          vx: (Math.random() - 0.5) * (signal ? 0.035 : 0.16),
          vy: (Math.random() - 0.5) * (signal ? 0.035 : 0.16),
          radius: signal ? 2 + confidence * 5.5 : (Math.random() > 0.84 ? 2.5 : 1.5),
          tone: signal ? (signal.prediction === 'malicious' ? 'alert' : 'verified') : 'ambient'
        });
      }
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      particles.forEach((particle) => {
        if (!reducedMotion) {
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < 0 || particle.x > width) particle.vx *= -1;
          if (particle.y < 0 || particle.y > height) particle.vy *= -1;
        }

        const pointerDistance = Math.hypot(particle.x - pointer.x, particle.y - pointer.y);
        if (pointerDistance < 165) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(pointer.x, pointer.y);
          context.strokeStyle = `rgba(66, 217, 255, ${0.3 * (1 - pointerDistance / 165)})`;
          context.lineWidth = 1;
          context.stroke();
        }
      });

      if (hasSignalGraph) {
        for (let index = 1; index < particles.length; index += 1) {
          context.beginPath();
          context.moveTo(particles[index - 1].x, particles[index - 1].y);
          context.lineTo(particles[index].x, particles[index].y);
          context.strokeStyle = `rgba(66, 217, 255, ${0.1 + (index / particles.length) * 0.16})`;
          context.lineWidth = 0.8 + (index / particles.length) * 0.5;
          context.stroke();
        }
      } else {
        particles.forEach((particle, index) => {
          for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
            const next = particles[nextIndex];
            const distance = Math.hypot(particle.x - next.x, particle.y - next.y);
            if (distance < 145) {
              context.beginPath();
              context.moveTo(particle.x, particle.y);
              context.lineTo(next.x, next.y);
              context.strokeStyle = `rgba(66, 217, 255, ${0.2 * (1 - distance / 145)})`;
              context.lineWidth = 0.8;
              context.stroke();
            }
          }
        });
      }

      particles.forEach((particle) => {
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = particle.tone === 'alert'
          ? 'rgba(255, 81, 100, 0.96)'
          : (particle.tone === 'verified'
            ? 'rgba(66, 217, 255, 0.98)'
            : 'rgba(143, 202, 220, 0.7)');
        context.shadowColor = particle.tone === 'alert' ? '#ff5164' : '#42d9ff';
        context.shadowBlur = particle.radius > 2 ? 5 + particle.radius : 4;
        context.fill();
        context.shadowBlur = 0;
      });

      if (!reducedMotion) frame = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (event) => {
      const bounds = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    };
    const onPointerLeave = () => { pointer = { x: -1000, y: -1000 }; };
    const handleResize = () => {
      resize();
      if (reducedMotion) draw();
    };

    resize();
    draw();
    window.addEventListener('resize', handleResize);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [signals]);

  return <canvas className="network-field" ref={canvasRef} aria-hidden="true" />;
};

export default NetworkField;
