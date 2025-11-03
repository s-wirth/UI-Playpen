'use client';

import React, { useRef, useEffect, useState } from 'react';

interface ColorPickerProps {
  title?: string;
  onColorChange?: (color: string) => void;
}

export default function ColorPicker({ title, onColorChange }: ColorPickerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedColor, setSelectedColor] = useState('#3b82f6');
  const [brightness, setBrightness] = useState(100);
  const [hue, setHue] = useState(217);
  const [saturation, setSaturation] = useState(91);
  const [colorPin, setColorPin] = useState({ x: 0, y: 0 });

  // Helper function to convert HSL to hex
  const hslToHex = (h: number, s: number, l: number): string => {
    l = l / 100;
    const a = (s * Math.min(l, 1 - l)) / 100;
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color);
    };
    return `#${[f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, '0')).join('')}`;
  };

  // Generate random color
  const generateRandomColor = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2;
    const innerRadius = 10;

    // Random angle for hue
    const randomAngle = Math.random() * 360;

    // Random distance between inner and outer radius
    const randomDistance = innerRadius + Math.random() * (radius - innerRadius);

    // Calculate position
    const x = centerX + randomDistance * Math.cos((randomAngle * Math.PI) / 180);
    const y = centerY + randomDistance * Math.sin((randomAngle * Math.PI) / 180);

    setColorPin({ x, y });

    // Calculate color values
    const normalizedDistance = (randomDistance - innerRadius) / (radius - innerRadius);
    const newSaturation = normalizedDistance * 100;
    const newBrightness = 100 - (normalizedDistance * 50);

    setHue(randomAngle);
    setSaturation(newSaturation);
    setBrightness(newBrightness);
  };

  // Set initial random color on mount
  useEffect(() => {
    generateRandomColor();
  }, []);

  // Redraw canvas when brightness or colorPin changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2;
    const innerRadius = 10;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw color wheel
    for (let angle = 0; angle < 360; angle += 0.5) {
      for (let r = innerRadius; r <= radius; r++) {
        // Normalize distance between inner and outer radius
        const normalizedDistance = (r - innerRadius) / (radius - innerRadius);
        const sat = normalizedDistance * 100;
        // Brightness decreases as we move outward from inner circle
        const lightness = 100 - (normalizedDistance * 50);

        ctx.fillStyle = `hsl(${angle}, ${sat}%, ${lightness}%)`;
        ctx.beginPath();
        const x = centerX + r * Math.cos((angle * Math.PI) / 180);
        const y = centerY + r * Math.sin((angle * Math.PI) / 180);
        ctx.arc(x, y, 1, 0, 2 * Math.PI);
        ctx.fill();
      }
    }

    // Draw white inner circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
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

  }, [brightness, colorPin]);

  // Update color pin position when HSB values change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2;
    const innerRadius = 10;

    // Calculate distance from saturation and brightness
    // brightness: 100 (center) -> 50 (edge)
    // saturation: 0 (center) -> 100 (edge)
    const normalizedDistance = saturation / 100;
    const distance = innerRadius + normalizedDistance * (radius - innerRadius);

    // Calculate position from hue and distance
    const x = centerX + distance * Math.cos((hue * Math.PI) / 180);
    const y = centerY + distance * Math.sin((hue * Math.PI) / 180);

    setColorPin({ x, y });
  }, [hue, saturation, brightness]);

  // Update selected color when brightness, hue, or saturation changes
  useEffect(() => {
    const hexColor = hslToHex(hue, saturation, brightness);
    setSelectedColor(hexColor);
    if (onColorChange) {
      onColorChange(hexColor);
    }
  }, [brightness, hue, saturation, onColorChange]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Scale coordinates to canvas internal dimensions
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = clickX * scaleX;
    const y = clickY * scaleY;

    // Calculate position relative to center
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const dx = x - centerX;
    const dy = y - centerY;

    // Convert to polar coordinates
    const distance = Math.sqrt(dx * dx + dy * dy);
    const radius = Math.min(canvas.width, canvas.height) / 2;
    const innerRadius = 10;

    // Only register clicks within the wheel
    if (distance > radius) return;

    setColorPin({ x, y });

    // Calculate hue from angle
    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;

    // If within inner circle, set to white
    if (distance <= innerRadius) {
      setHue(angle);
      setSaturation(0);
      setBrightness(100);
    } else {
      // Normalize distance between inner and outer radius
      const normalizedDistance = (distance - innerRadius) / (radius - innerRadius);
      const newSaturation = normalizedDistance * 100;
      // Brightness decreases as we move outward
      const newBrightness = 100 - (normalizedDistance * 50);

      setHue(angle);
      setSaturation(newSaturation);
      setBrightness(newBrightness);
    }
  };

  return (
    <div className="bg-gray-800 rounded-xl shadow-md p-6 border border-gray-700 mb-8">
      {title && (
        <h3 className="text-xl font-semibold mb-4 text-gray-100">{title}</h3>
      )}

      <div className="space-y-4">
        <div className="flex flex-col gap-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm text-gray-400">
                Select Color
              </label>
              <button
                onClick={generateRandomColor}
                className="px-3 py-1 text-sm bg-gray-700 text-gray-100 hover:bg-gray-600 rounded-lg transition-all"
              >
                Random
              </button>
            </div>
            <canvas
              ref={canvasRef}
              width={300}
              height={300}
              onClick={handleCanvasClick}
              className="cursor-crosshair rounded-full border border-white w-full max-w-md"
            />
          </div>

          <div className="space-y-3">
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
                className="w-full max-w-md"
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
                className="w-full max-w-md"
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
                className="w-full max-w-md"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-lg border-2 border-gray-600 shadow-lg"
              style={{ backgroundColor: selectedColor }}
            />
            <div>
              <h2>Selected Color</h2>
              <div>
                <p className="text-sm text-gray-400">Hex</p>
                <p className="text-lg font-mono text-gray-100">{selectedColor}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400">HSB</p>
                <p className="text-lg font-mono text-gray-100">{`H: ${Math.round(hue)} S: ${Math.round(saturation)} B: ${Math.round(brightness)}`}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
