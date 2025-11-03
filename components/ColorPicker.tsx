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

  // Redraw canvas when brightness or colorPin changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Create horizontal gradient (hue)
    for (let x = 0; x < width; x++) {
      const hue = (x / width) * 360;

      // Create vertical gradient (saturation)
      for (let y = 0; y < height; y++) {
        const saturation = 100 - (y / height) * 100;
        const lightness = brightness / 2;

        ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Draw pin on top of gradient if position is set
    if (colorPin.x > 0 || colorPin.y > 0) {
      ctx.beginPath();
      ctx.arc(colorPin.x, colorPin.y, 8, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

  }, [brightness, colorPin]);

  // Update selected color when brightness, hue, or saturation changes
  useEffect(() => {
    const hexColor = hslToHex(hue, saturation, brightness / 2);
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

    setColorPin({ x, y });

    // Calculate hue and saturation from click position
    const newHue = (x / canvas.width) * 360;
    const newSaturation = 100 - (y / canvas.height) * 100;

    setHue(newHue);
    setSaturation(newSaturation);
  };

  return (
    <div className="bg-gray-800 rounded-xl shadow-md p-6 border border-gray-700 mb-8">
      {title && (
        <h3 className="text-xl font-semibold mb-4 text-gray-100">{title}</h3>
      )}

      <div className="space-y-4">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-sm text-gray-400 block mb-2">
              Select Color
            </label>
            <canvas
              ref={canvasRef}
              width={360}
              height={200}
              onClick={handleCanvasClick}
              className="cursor-crosshair rounded-lg border border-white w-full max-w-md"
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 block mb-2">
              Brightness: {brightness}%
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

          <div>
            <label className="text-sm text-gray-400 block mb-2">
              Saturation: {saturation}%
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
                <p className="text-lg font-mono text-gray-100">{`H: ${hue} S: ${saturation} B: ${brightness}`}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
