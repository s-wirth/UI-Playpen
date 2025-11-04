'use client';

import React, { useEffect } from 'react';
import { useColorPicker } from './ColorPickerContext';

export default function ColorPickerWheel() {
  const {
    hue,
    saturation,
    brightness,
    colorPin,
    canvasRef,
    setHue,
    setSaturation,
    setBrightness,
    setColorPin,
    handleCanvasClick
  } = useColorPicker();

  // Redraw canvas when brightness or colorPin changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const {width, height} = canvas;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2;
    const innerRadius = 10;

    ctx.clearRect(0, 0, width, height);

    // Draw color wheel
    for (let angle = 0; angle < 360; angle += 0.5) {
      for (let r = innerRadius; r <= radius; r++) {
        const normalizedDistance = (r - innerRadius) / (radius - innerRadius);
        const sat = normalizedDistance * 100;
        const lightness = brightness - (normalizedDistance * (brightness / 2));

        ctx.fillStyle = `hsl(${angle}, ${sat}%, ${lightness}%)`;
        ctx.beginPath();
        const x = centerX + r * Math.cos((angle * Math.PI) / 180);
        const y = centerY + r * Math.sin((angle * Math.PI) / 180);
        ctx.arc(x, y, 1, 0, 2 * Math.PI);
        ctx.fill();
      }
    }

    // Draw inner circle with brightness-adjusted color
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius, 0, 2 * Math.PI);
    ctx.fillStyle = `hsl(0, 0%, ${brightness}%)`;
    ctx.fill();

    // Draw pin on top of wheel if position is set
    if (colorPin.x > 0 || colorPin.y > 0) {
      ctx.beginPath();
      ctx.arc(colorPin.x, colorPin.y, 8, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.fill();
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }, [brightness, colorPin, canvasRef]);

  // Update color pin position when HSB values change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const {width, height} = canvas;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2;
    const innerRadius = 10;

    const normalizedDistance = saturation / 100;
    const distance = innerRadius + normalizedDistance * (radius - innerRadius);

    const x = centerX + distance * Math.cos((hue * Math.PI) / 180);
    const y = centerY + distance * Math.sin((hue * Math.PI) / 180);

    setColorPin({ x, y });
  }, [hue, saturation, brightness, canvasRef, setColorPin]);

  return (
    <div className="lg:col-span-2 space-y-6">
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={250}
          height={250}
          onClick={handleCanvasClick}
          className="cursor-crosshair rounded-full border border-white max-w-[250px]"
        />
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm text-gray-400 block mb-2">
            Hue: {Math.round(hue)}°
          </label>
          <input
            type="range"
            min="0"
            max="360"
            value={hue}
            onChange={(e) => setHue(Number(e.target.value))}
            className="w-full"
          />
        </div>

        <div>
          <label className="text-sm text-gray-400 block mb-2">
            Saturation: {Math.round(saturation)}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={saturation}
            onChange={(e) => setSaturation(Number(e.target.value))}
            className="w-full"
          />
        </div>

        <div>
          <label className="text-sm text-gray-400 block mb-2">
            Brightness: {Math.round(brightness)}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
