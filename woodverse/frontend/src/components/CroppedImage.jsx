import { useEffect, useRef, useState } from "react";

export function CroppedImage({ crop, src, label, className = "" }) {
  const ref = useRef(null);
  const [source, setSource] = useState(null);

  useEffect(() => {
    if (typeof Image !== "undefined") {
      const img = new Image();
      img.src = "/assets/frame-3.webp";
      setSource(img);
    }
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !crop || src || !source) return;

    let animFrame = null;
    let lastW = 0;
    let lastH = 0;

    function draw() {
      if (!canvas) return;
      const [sx, sy, sw, sh] = crop.split(",").map(Number);
      const rect = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      const targetW = Math.max(1, Math.round(rect.width * ratio));
      const targetH = Math.max(1, Math.round(rect.height * ratio));

      if (canvas.width === targetW && canvas.height === targetH && lastW === targetW && lastH === targetH) {
        return;
      }

      canvas.width = targetW;
      canvas.height = targetH;
      lastW = targetW;
      lastH = targetH;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, targetW, targetH);
        ctx.drawImage(source, sx, sy, sw, sh, 0, 0, targetW, targetH);
      }
    }

    function scheduleDraw() {
      if (animFrame) cancelAnimationFrame(animFrame);
      animFrame = requestAnimationFrame(draw);
    }

    if (source.complete) {
      draw();
    } else {
      source.addEventListener("load", draw, { once: true });
    }

    window.addEventListener("resize", scheduleDraw, { passive: true });
    return () => {
      if (animFrame) cancelAnimationFrame(animFrame);
      if (source) source.removeEventListener("load", draw);
      window.removeEventListener("resize", scheduleDraw);
    };
  }, [crop, src, source]);

  if (src) {
    return <img src={src} alt={label} loading="lazy" decoding="async" className={`block h-full w-full object-cover ${className}`} />;
  }

  return <canvas ref={ref} aria-label={label} className={`block h-full w-full ${className}`} />;
}
