import React, { useEffect, useRef } from "react";

export default function SpriteWalker({
  src,
  idleSrc = null,
  isGif = false,
  cols = 6,
  rows = 5,
  totalFrames = 30,
  fps = 30,
  scale = 1,
  width = null,
  isWalking = true,
  flipX = false,
  idleFrame = 0,
}) {
  const canvasRef = useRef(null);
  const treatAsGif =
    isGif || (typeof src === "string" && src.toLowerCase().includes(".gif"));

  useEffect(() => {
    if (treatAsGif) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let cancelled = false;
    let animationFrameId = null;
    const img = new Image();

    let currentFrame = isWalking ? 0 : idleFrame;
    let lastTime = performance.now();
    let accumulator = 0;
    const frameDuration = 1000 / Math.max(1, fps);

    const drawFrame = (frameIndex) => {
      const safeTotal = Math.max(1, Math.min(totalFrames, cols * rows));
      const clampedIndex = ((frameIndex % safeTotal) + safeTotal) % safeTotal;
      const frameWidth = img.naturalWidth / cols;
      const frameHeight = img.naturalHeight / rows;

      if (!frameWidth || !frameHeight) return;

      const targetWidth = Math.max(1, Math.round(frameWidth * scale));
      const targetHeight = Math.max(1, Math.round(frameHeight * scale));

      if (canvas.width !== targetWidth) canvas.width = targetWidth;
      if (canvas.height !== targetHeight) canvas.height = targetHeight;

      const col = clampedIndex % cols;
      const row = Math.floor(clampedIndex / cols);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();

      if (flipX) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }

      ctx.drawImage(
        img,
        col * frameWidth,
        row * frameHeight,
        frameWidth,
        frameHeight,
        0,
        0,
        canvas.width,
        canvas.height
      );

      ctx.restore();
    };

    const render = (now) => {
      if (cancelled) return;

      const delta = Math.min(now - lastTime, 100);
      lastTime = now;

      if (isWalking) {
        accumulator += delta;
        while (accumulator >= frameDuration) {
          currentFrame = (currentFrame + 1) % Math.max(1, totalFrames);
          accumulator -= frameDuration;
        }
      } else {
        currentFrame = idleFrame;
        accumulator = 0;
      }

      drawFrame(currentFrame);
      animationFrameId = requestAnimationFrame(render);
    };

    img.onload = () => {
      if (cancelled) return;
      lastTime = performance.now();
      drawFrame(currentFrame);
      animationFrameId = requestAnimationFrame(render);
    };

    img.src = src;

    return () => {
      cancelled = true;
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [src, treatAsGif, cols, rows, totalFrames, fps, scale, isWalking, flipX, idleFrame]);

  if (treatAsGif) {
    const activeMedia = isWalking ? src : idleSrc || src;
    const computedWidth = width ?? `${Math.round(280 * scale)}px`;

    return (
      <img
        src={activeMedia}
        alt="Character token"
        style={{
          width: computedWidth,
          height: "auto",
          maxWidth: "none",
          transform: flipX ? "scaleX(-1)" : "scaleX(1)",
          transformOrigin: "center bottom",
          display: "block",
        }}
      />
    );
  }

  return <canvas ref={canvasRef} />;
}