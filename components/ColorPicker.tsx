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
  }, [brightness]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(x, y, 1, 1);
    const [r, g, b] = imageData.data;

    const color = `rgb(${r}, ${g}, ${b})`;
    const hexColor = `#${[r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')}`;

    setSelectedColor(hexColor);
    if (onColorChange) {
      onColorChange(hexColor);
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
            <label className="text-sm text-gray-400 block mb-2">
              Select Color
            </label>
            <canvas
              ref={canvasRef}
              width={400}
              height={200}
              onClick={handleCanvasClick}
              className="cursor-crosshair rounded-lg border border-gray-600 w-full max-w-md"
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

          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-lg border-2 border-gray-600 shadow-lg"
              style={{ backgroundColor: selectedColor }}
            />
            <div>
              <p className="text-sm text-gray-400">Selected Color</p>
              <p className="text-lg font-mono text-gray-100">{selectedColor}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
