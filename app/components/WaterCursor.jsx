"use client";

import { useEffect, useRef } from "react";

const TECH_GLYPHS = ["</>", "{}", "01", "=>", "[]", "::"];

export default function WaterCursor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pulses = [];
    const glyphs = [];
    const pointer = { x: -100, y: -100, active: false };
    let lastX = null;
    let lastY = null;
    let lastSpawn = 0;
    let glyphIdx = 0;
    let rafId = null;

    const spawnTechEffect = (x, y, isClick = false) => {
      pulses.push({
        x,
        y,
        radius: isClick ? 6 : 4,
        maxRadius: isClick ? 56 : 32,
        alpha: isClick ? 0.42 : 0.25,
        growth: isClick ? 2.1 : 1.4,
        color: isClick ? "220, 38, 38" : "11, 36, 102",
      });

      if (isClick || glyphs.length < 12) {
        const angle = Math.random() * Math.PI * 2;
        const speed = isClick ? 1.2 : 0.55;
        glyphs.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          text: TECH_GLYPHS[glyphIdx % TECH_GLYPHS.length],
          alpha: isClick ? 0.55 : 0.34,
          color: glyphIdx % 3 === 0 ? "220, 38, 38" : "11, 36, 102",
        });
        glyphIdx += 1;
      }

      if (pulses.length > 40) pulses.splice(0, pulses.length - 40);
      if (glyphs.length > 18) glyphs.splice(0, glyphs.length - 18);
    };

    const startLoop = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle IT crosshair reticle around cursor (no blue trail)
      if (pointer.active) {
        ctx.save();
        ctx.translate(pointer.x, pointer.y);
        ctx.strokeStyle = "rgba(11, 36, 102, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.stroke();

        // 4 micro tech ticks
        ctx.strokeStyle = "rgba(220, 38, 38, 0.6)";
        ctx.beginPath();
        ctx.moveTo(-16, 0);
        ctx.lineTo(-10, 0);
        ctx.moveTo(10, 0);
        ctx.lineTo(16, 0);
        ctx.moveTo(0, -16);
        ctx.lineTo(0, -10);
        ctx.moveTo(0, 10);
        ctx.lineTo(0, 16);
        ctx.stroke();
        ctx.restore();
      }

      // Expanding geometric tech rings
      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i];
        p.radius += p.growth;
        const progress = p.radius / p.maxRadius;
        const alpha = p.alpha * (1 - progress);
        if (progress >= 1 || alpha <= 0.01) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${p.color}, ${alpha})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // Subtle IT code glyphs
      ctx.font = "600 11px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = glyphs.length - 1; i >= 0; i -= 1) {
        const g = glyphs[i];
        g.x += g.vx;
        g.y += g.vy;
        g.alpha -= 0.012;
        if (g.alpha <= 0.01) {
          glyphs.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(${g.color}, ${g.alpha})`;
        ctx.fillText(g.text, g.x, g.y);
      }

      if (pointer.active || pulses.length > 0 || glyphs.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const onPointerMove = (e) => {
      const now = performance.now();
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = e.pointerType !== "touch";

      const dist =
        lastX !== null && lastY !== null
          ? Math.hypot(e.clientX - lastX, e.clientY - lastY)
          : 0;

      if (dist > 28 || now - lastSpawn > 140) {
        spawnTechEffect(e.clientX, e.clientY, false);
        lastX = e.clientX;
        lastY = e.clientY;
        lastSpawn = now;
      }

      startLoop();
    };

    const onPointerDown = (e) => {
      spawnTechEffect(e.clientX, e.clientY, true);
      startLoop();
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mouseleave", onPointerLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[55]"
    />
  );
}
