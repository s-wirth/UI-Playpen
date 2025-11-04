'use client';

import React, { useRef, useEffect, useState, useMemo } from 'react';

interface ColorPickerProps {
  title?: string;
  onColorChange?: (color: string) => void;
}

export default function ColorPicker({ title, onColorChange }: ColorPickerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [brightness, setBrightness] = useState(100);
  const [hue, setHue] = useState(217);
  const [saturation, setSaturation] = useState(91);
  const [colorPin, setColorPin] = useState({ x: 0, y: 0 });
  const [collections, setCollections] = useState<{ [key: string]: string[] }>({
    'Collection 1': [],
    'Collection 2': [],
    'Collection 3': []
  });
  const [activeCollection, setActiveCollection] = useState('Collection 1');
  const [collapsedCollections, setCollapsedCollections] = useState<Set<string>>(new Set());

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

    const {width, height} = canvas;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2;
    const innerRadius = 10;

    // Random angle for hue
    const randomAngle = Math.random() * 360;

    // Random distance between inner and outer radius
    const randomDistance = innerRadius + Math.random() * (radius - innerRadius);

    // Random brightness
    const randomBrightness = Math.random() * 100;

    // Calculate position
    const x = centerX + randomDistance * Math.cos((randomAngle * Math.PI) / 180);
    const y = centerY + randomDistance * Math.sin((randomAngle * Math.PI) / 180);

    setColorPin({ x, y });

    // Calculate color values
    const normalizedDistance = (randomDistance - innerRadius) / (radius - innerRadius);
    const newSaturation = normalizedDistance * 100;

    setHue(randomAngle);
    setSaturation(newSaturation);
    setBrightness(randomBrightness);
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

    const {width, height} = canvas;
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
        // Lightness scales with brightness: from brightness% at center to brightness/2% at edge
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

  // Calculate selected color from HSB values
  const selectedColor = useMemo(() => {
    return hslToHex(hue, saturation, brightness);
  }, [hue, saturation, brightness]);

  // Notify parent of color changes
  useEffect(() => {
    if (onColorChange) {
      onColorChange(selectedColor);
    }
  }, [selectedColor, onColorChange]);

  // Save current color to active collection
  const saveColor = () => {
    const currentColors = collections[activeCollection];
    if (!currentColors.includes(selectedColor)) {
      setCollections({
        ...collections,
        [activeCollection]: [...currentColors, selectedColor]
      });
    }
  };

  // Load a saved color into the picker
  const loadColor = (color: string) => {
    // Convert hex to HSB
    const r = parseInt(color.slice(1, 3), 16) / 255;
    const g = parseInt(color.slice(3, 5), 16) / 255;
    const b = parseInt(color.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let h = 0;
    if (delta !== 0) {
      if (max === r) h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / delta + 2) / 6;
      else h = ((r - g) / delta + 4) / 6;
    }

    const s = max === 0 ? 0 : delta / max;
    const v = max;

    setHue(h * 360);
    setSaturation(s * 100);
    setBrightness(v * 100);
  };

  // Toggle collection collapsed state
  const toggleCollection = (collectionName: string) => {
    const newCollapsed = new Set(collapsedCollections);
    if (newCollapsed.has(collectionName)) {
      newCollapsed.delete(collectionName);
    } else {
      newCollapsed.add(collectionName);
    }
    setCollapsedCollections(newCollapsed);
  };

  // Copy text to clipboard
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Handle hex input change
  const handleHexInput = (value: string) => {
    // Ensure it starts with #
    if (!value.startsWith('#')) {
      value = '#' + value;
    }

    // Validate hex format
    if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
      loadColor(value);
    }
  };

  // Handle HSB input changes
  const handleHueInput = (value: string) => {
    const num = parseInt(value);
    if (!isNaN(num) && num >= 0 && num <= 360) {
      setHue(num);
    }
  };

  const handleSaturationInput = (value: string) => {
    const num = parseInt(value);
    if (!isNaN(num) && num >= 0 && num <= 100) {
      setSaturation(num);
    }
  };

  const handleBrightnessInput = (value: string) => {
    const num = parseInt(value);
    if (!isNaN(num) && num >= 0 && num <= 100) {
      setBrightness(num);
    }
  };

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

    // Calculate saturation from distance
    const normalizedDistance = Math.max(0, Math.min(1, (distance - innerRadius) / (radius - innerRadius)));
    const newSaturation = normalizedDistance * 100;

    setHue(angle);
    setSaturation(newSaturation);
    // Brightness remains at current slider value
  };

  return (
    <div className="bg-gray-800 rounded-xl shadow-md p-6 border border-gray-700 mb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-700">
        <h3 className="text-2xl font-semibold text-gray-100">Color Picker</h3>
        <div className="flex items-center gap-3">
          <button
            onClick={generateRandomColor}
            className="px-4 py-2 bg-gray-700 text-gray-100 hover:bg-gray-600 rounded-lg transition-all"
          >
            Random
          </button>
          <button
            onClick={saveColor}
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-all"
          >
            Save
          </button>
          <select
            value={activeCollection}
            onChange={(e) => setActiveCollection(e.target.value)}
            className="px-4 py-2 bg-gray-700 text-gray-100 rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
          >
            {Object.keys(collections).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Body */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Color Wheel Section - 2 units */}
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

        {/* Current Color Section - 1 unit */}
        <div className="lg:col-span-1 flex flex-col space-y-6">
          <div className="flex justify-center">
            <div
              className="w-32 h-32 rounded-lg border-2 border-gray-600 shadow-lg"
              style={{ backgroundColor: selectedColor }}
            />
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-gray-400">Hex</label>
                <button
                  onClick={() => copyToClipboard(selectedColor)}
                  className="text-xs text-blue-400 hover:text-blue-300"
                >
                  Copy
                </button>
              </div>
              <input
                type="text"
                value={selectedColor}
                onChange={(e) => handleHexInput(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 text-gray-100 rounded-lg border border-gray-600 font-mono text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-gray-400">HSB</label>
                <button
                  onClick={() => copyToClipboard(`${Math.round(hue)}, ${Math.round(saturation)}, ${Math.round(brightness)}`)}
                  className="text-xs text-blue-400 hover:text-blue-300"
                >
                  Copy
                </button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 w-4">H:</span>
                  <input
                    type="number"
                    min="0"
                    max="360"
                    value={Math.round(hue)}
                    onChange={(e) => handleHueInput(e.target.value)}
                    className="flex-1 px-2 py-1 bg-gray-700 text-gray-100 rounded border border-gray-600 font-mono text-sm focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-xs text-gray-400">°</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 w-4">S:</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={Math.round(saturation)}
                    onChange={(e) => handleSaturationInput(e.target.value)}
                    className="flex-1 px-2 py-1 bg-gray-700 text-gray-100 rounded border border-gray-600 font-mono text-sm focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-xs text-gray-400">%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 w-4">B:</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={Math.round(brightness)}
                    onChange={(e) => handleBrightnessInput(e.target.value)}
                    className="flex-1 px-2 py-1 bg-gray-700 text-gray-100 rounded border border-gray-600 font-mono text-sm focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-xs text-gray-400">%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Color Palette Section - 2 units */}
        <div className="lg:col-span-2 space-y-4">
          {Object.entries(collections).map(([name, colors]) => (
            <div key={name} className="border border-gray-700 rounded-lg">
              <button
                onClick={() => toggleCollection(name)}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-750 transition-colors"
              >
                <span className="font-semibold text-gray-100">{name}</span>
                <span className="text-gray-400">
                  {collapsedCollections.has(name) ? '▶' : '▼'}
                </span>
              </button>

              {!collapsedCollections.has(name) && (
                <div className="p-4 pt-0">
                  {colors.length === 0 ? (
                    <p className="text-gray-500 text-center py-4 text-sm">No colors saved</p>
                  ) : (
                    <div className="grid grid-cols-4 gap-2">
                      {colors.map((color, index) => (
                        <div
                          key={index}
                          className="aspect-square rounded-lg border-2 border-gray-600 cursor-pointer hover:scale-105 transition-transform"
                          style={{ backgroundColor: color }}
                          onClick={() => loadColor(color)}
                          title={color}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
