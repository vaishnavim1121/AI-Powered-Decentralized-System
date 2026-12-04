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
        .slice(-30);
      hasSignalGraph = graphSignals.length > 0;
      const count = hasSignalGraph
        ? graphSignals.length
        : Math.min(240, Math.max(75, Math.floor((width * height) / 5000)));
      const graphWidth = width * 0.44;
      const graphHeight = height * 0.38;
      particles.length = 0;
      for (let i = 0; i < count; i += 1) {
        const signal = graphSignals[i];
        const confidenceValue = Number(signal?.confidence);
        const confidence = Number.isFinite(confidenceValue)
          ? Math.max(0, Math.min(1, confidenceValue > 1 ? confidenceValue / 100 : confidenceValue))
          : 0.5;
        const signalId = String(signal?.id ?? i);
        const phase = [...signalId].reduce((total, character) => total + character.charCodeAt(0), 0) % 100;
        const angle = i * 2.39996 + phase * 0.008;
        const distance = Math.sqrt((i + 0.5) / count);
        const isStar = !signal && Math.random() > 0.88;
        const radius = signal ? 3 + confidence * 7 : (isStar ? 3.2 + Math.random() * 1.2 : 1.5 + Math.random() * 1.1);
        particles.push({
          x: signal ? width * 0.5 + Math.cos(angle) * distance * graphWidth : Math.random() * width,
          y: signal ? height * 0.53 + Math.sin(angle) * distance * graphHeight : Math.random() * height,
          vx: (Math.random() - 0.5) * (signal ? 0.06 : 0.24),
          vy: (Math.random() - 0.5) * (signal ? 0.06 : 0.24),
          baseRadius: radius,
          radius,
          confidence,
          isStar,
          twinkle: Math.random() * Math.PI * 2,
          signal,
          tone: signal ? (signal.prediction === 'malicious' ? 'alert' : 'verified') : 'ambient'
        });
      }
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      if (hasSignalGraph) {
        context.save();
        context.strokeStyle = 'rgba(126, 190, 211, 0.11)';
        context.lineWidth = 1;
        for (let ring = 1; ring <= 3; ring += 1) {
          context.beginPath();
          context.ellipse(width / 2, height * 0.53, width * 0.44 * ring / 3, height * 0.38 * ring / 3, 0, 0, Math.PI * 2);
          context.stroke();
        }
        context.setLineDash([3, 9]);
        for (let column = 1; column < 8; column += 1) {
          const x = width * column / 8;
          context.beginPath();
          context.moveTo(x, 15);
          context.lineTo(x, height - 15);
          context.stroke();
        }
        context.restore();
      }

      particles.forEach((particle) => {
        if (!reducedMotion) {
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < 0 || particle.x > width) particle.vx *= -1;
          if (particle.y < 0 || particle.y > height) particle.vy *= -1;
          if (particle.signal) {
            particle.radius = particle.baseRadius * (1 + Math.sin(Date.now() / 750 + particle.confidence * 5) * 0.055);
          }
        }
        particle.opacity = particle.signal || reducedMotion
          ? 1
          : 0.66 + (Math.sin(Date.now() / 800 + particle.twinkle) + 1) * 0.14;

        const pointerDistance = Math.hypot(particle.x - pointer.x, particle.y - pointer.y);
        if (pointerDistance < 165) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(pointer.x, pointer.y);
          context.strokeStyle = `rgba(66, 217, 255, ${0.48 * (1 - pointerDistance / 165)})`;
          context.lineWidth = 1.2;
          context.stroke();
        }
      });

      if (hasSignalGraph) {
        for (let index = 1; index < particles.length; index += 1) {
          const previous = particles[index - 1];
          const current = particles[index];
          const middleX = (previous.x + current.x) / 2;
          const middleY = (previous.y + current.y) / 2;
          const dx = current.x - previous.x;
          const dy = current.y - previous.y;
          const curve = index % 2 === 0 ? 9 : -9;
          const alertLink = previous.tone === 'alert' || current.tone === 'alert';
          context.beginPath();
          context.moveTo(previous.x, previous.y);
          context.quadraticCurveTo(middleX - dy * curve / 100, middleY + dx * curve / 100, current.x, current.y);
          context.strokeStyle = alertLink
            ? `rgba(255, 81, 100, ${0.24 + (index / particles.length) * 0.28})`
            : `rgba(66, 217, 255, ${0.22 + (index / particles.length) * 0.3})`;
          context.lineWidth = 1 + (index / particles.length) * 0.8;
          context.stroke();
        }
      } else {
        particles.forEach((particle, index) => {
          const nearest = [];
          for (let nextIndex = 0; nextIndex < particles.length; nextIndex += 1) {
            if (nextIndex === index) continue;
            const next = particles[nextIndex];
            const distance = Math.hypot(particle.x - next.x, particle.y - next.y);
            if (distance >= 190) continue;
            if (nearest.length < 3) {
              nearest.push({ index: nextIndex, distance });
            } else {
              let farthest = 0;
              for (let candidate = 1; candidate < nearest.length; candidate += 1) {
                if (nearest[candidate].distance > nearest[farthest].distance) farthest = candidate;
              }
              if (distance < nearest[farthest].distance) nearest[farthest] = { index: nextIndex, distance };
            }
          }
          nearest.forEach(({ index: nextIndex, distance }) => {
            if (nextIndex < index) return;
            const next = particles[nextIndex];
            const strength = 1 - distance / 190;
            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(next.x, next.y);
            context.strokeStyle = `rgba(66, 217, 255, ${0.2 + strength * 0.34})`;
            context.lineWidth = 0.85 + strength * 0.8;
            context.stroke();
          });
        });
      }

      particles.forEach((particle) => {
        if (particle.signal) {
          context.beginPath();
          context.arc(particle.x, particle.y, particle.radius + 5, 0, Math.PI * 2);
          context.fillStyle = particle.tone === 'alert'
            ? 'rgba(255, 81, 100, 0.12)'
            : 'rgba(66, 217, 255, 0.13)';
          context.fill();
        } else if (particle.isStar) {
          context.beginPath();
          context.arc(particle.x, particle.y, particle.radius * 3.4, 0, Math.PI * 2);
          context.fillStyle = `rgba(66, 217, 255, ${0.045 * particle.opacity})`;
          context.fill();
        }
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = particle.tone === 'alert'
          ? 'rgba(255, 81, 100, 0.96)'
          : (particle.tone === 'verified'
            ? 'rgba(66, 217, 255, 0.98)'
            : `rgba(143, 222, 242, ${particle.opacity})`);
        context.shadowColor = particle.tone === 'alert' ? '#ff5164' : '#42d9ff';
        context.shadowBlur = particle.signal ? 14 : (particle.isStar ? 18 : (particle.radius > 2 ? 11 : 7));
        context.fill();
        context.shadowBlur = 0;
        if (particle.signal) {
          context.beginPath();
          context.arc(particle.x, particle.y, 1.5, 0, Math.PI * 2);
          context.fillStyle = '#07141b';
          context.fill();
        }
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
