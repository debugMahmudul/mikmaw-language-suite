import React, { useEffect, useRef } from "react";

export default function SpriteWalker({
  src,
  idleSrc,
  isGif = false,
  width = "72px",
  cols = 6,
  rows = 5,
  totalFrames = 30,
  fps = 30,
  scale = 1,
  isWalking = true,
  flipX = false,
  idleFrame = 0,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (isGif) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.src = src;

    let animationFrameId;
    let currentFrame = isWalking ? 0 : idleFrame;
    let lastTime = performance.now();
    let accumulator = 0;
    const frameDuration = 1000 / fps;

    img.onload = () => {
      const frameWidth = img.naturalWidth / cols;
      const frameHeight = img.naturalHeight / rows;

      canvas.width = frameWidth * scale;
      canvas.height = frameHeight * scale;

      const drawFrame = (frameIndex) => {
        const col = frameIndex % cols;
        const row = Math.floor(frameIndex / cols);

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
        const delta = now - lastTime;
        lastTime = now;

        if (isWalking) {
          accumulator += delta;
          while (accumulator >= frameDuration) {
            currentFrame = (currentFrame + 1) % totalFrames;
            accumulator -= frameDuration;
          }
        } else {
          currentFrame = idleFrame;
          accumulator = 0;
        }

        drawFrame(currentFrame);
        animationFrameId = requestAnimationFrame(render);
      };

      drawFrame(currentFrame);
      animationFrameId = requestAnimationFrame(render);
    };

    return () => cancelAnimationFrame(animationFrameId);
  }, [isGif, src, cols, rows, totalFrames, fps, scale, isWalking, flipX, idleFrame]);

  if (isGif) {
    return (
      <img
        src={isWalking || !idleSrc ? src : idleSrc}
        alt=""
        draggable={false}
        style={{
          display: "block",
          width,
          height: "auto",
          overflow: "visible",
          transform: flipX ? "scaleX(-1)" : "none",
          transformOrigin: "center bottom",
        }}
      />
    );
  }

  return <canvas ref={canvasRef} />;
}
