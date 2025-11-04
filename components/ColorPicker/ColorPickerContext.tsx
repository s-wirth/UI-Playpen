'use client';

import React, { createContext, useContext, useState, useRef, useEffect, useMemo, ReactNode } from 'react';

interface ColorPickerState {
  hue: number;
  saturation: number;
  brightness: number;
  colorPin: { x: number; y: number };
  selectedColor: string;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

interface ColorPickerContextType extends ColorPickerState {
  setHue: (value: number) => void;
  setSaturation: (value: number) => void;
  setBrightness: (value: number) => void;
  setColorPin: (value: { x: number; y: number }) => void;
  hslToHex: (h: number, s: number, l: number) => string;
  generateRandomColor: () => void;
  loadColor: (color: string) => void;
  copyToClipboard: (text: string) => void;
  handleHexInput: (value: string) => void;
  handleHueInput: (value: string) => void;
  handleSaturationInput: (value: string) => void;
  handleBrightnessInput: (value: string) => void;
  handleCanvasClick: (e: React.MouseEvent<HTMLCanvasElement>) => void;
}

const ColorPickerContext = createContext<ColorPickerContextType | undefined>(undefined);

export function ColorPickerProvider({ children, onColorChange }: { children: ReactNode; onColorChange?: (color: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [brightness, setBrightness] = useState(100);
  const [hue, setHue] = useState(217);
  const [saturation, setSaturation] = useState(91);
  const [colorPin, setColorPin] = useState({ x: 0, y: 0 });

  // Helper function to convert HSL to hex
  const hslToHex = (h: number, s: number, l: number): string => {
    l /= 100;
    const a = (s * Math.min(l, 1 - l)) / 100;
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color);
    };
    return `#${[f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, '0')).join('')}`;
  };

  // Calculate selected color from HSB values
  const selectedColor = useMemo(() => {
    // Use the same lightness formula as the canvas rendering
    const actualLightness = brightness * (1 - saturation / 200);
    return hslToHex(hue, saturation, actualLightness);
  }, [hue, saturation, brightness]);

  // Notify parent of color changes
  useEffect(() => {
    if (onColorChange) {
      onColorChange(selectedColor);
    }
  }, [selectedColor, onColorChange]);

  // Generate random color
  const generateRandomColor = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const {width, height} = canvas;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2;
    const innerRadius = 10;

    const randomAngle = Math.random() * 360;
    const randomDistance = innerRadius + Math.random() * (radius - innerRadius);
    const randomBrightness = Math.random() * 100;

    const x = centerX + randomDistance * Math.cos((randomAngle * Math.PI) / 180);
    const y = centerY + randomDistance * Math.sin((randomAngle * Math.PI) / 180);

    setColorPin({ x, y });

    const normalizedDistance = (randomDistance - innerRadius) / (radius - innerRadius);
    const newSaturation = normalizedDistance * 100;

    setHue(randomAngle);
    setSaturation(newSaturation);
    setBrightness(randomBrightness);
  };

  // Load a saved color into the picker
  const loadColor = (color: string) => {
    const r = parseInt(color.slice(1, 3), 16) / 255;
    const g = parseInt(color.slice(3, 5), 16) / 255;
    const b = parseInt(color.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    // Calculate hue
    let h = 0;
    if (delta !== 0) {
      if (max === r) h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / delta + 2) / 6;
      else h = ((r - g) / delta + 4) / 6;
    }

    // Calculate HSL values (these are the actual rendered values)
    const l = (max + min) / 2;
    const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

    // Reverse the canvas rendering formula to get brightness
    // Canvas formula: actualLightness = brightness * (1 - saturation/200)
    // Solving for brightness: brightness = actualLightness / (1 - saturation/200)
    const saturationPercent = s * 100;
    const actualLightnessPercent = l * 100;
    const brightnessPercent = saturationPercent >= 200
      ? actualLightnessPercent
      : actualLightnessPercent / (1 - saturationPercent / 200);

    setHue(h * 360);
    setSaturation(saturationPercent);
    setBrightness(brightnessPercent);
  };

  // Copy text to clipboard
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Handle hex input change
  const handleHexInput = (value: string) => {
    if (!value.startsWith('#')) {
      value = '#' + value;
    }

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

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = clickX * scaleX;
    const y = clickY * scaleY;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const dx = x - centerX;
    const dy = y - centerY;

    const distance = Math.sqrt(dx * dx + dy * dy);
    const radius = Math.min(canvas.width, canvas.height) / 2;
    const innerRadius = 10;

    if (distance > radius) return;

    setColorPin({ x, y });

    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;

    const normalizedDistance = Math.max(0, Math.min(1, (distance - innerRadius) / (radius - innerRadius)));
    const newSaturation = normalizedDistance * 100;

    setHue(angle);
    setSaturation(newSaturation);
  };

  // Set initial random color on mount
  useEffect(() => {
    generateRandomColor();
  }, []);

  const value: ColorPickerContextType = {
    hue,
    saturation,
    brightness,
    colorPin,
    selectedColor,
    canvasRef,
    setHue,
    setSaturation,
    setBrightness,
    setColorPin,
    hslToHex,
    generateRandomColor,
    loadColor,
    copyToClipboard,
    handleHexInput,
    handleHueInput,
    handleSaturationInput,
    handleBrightnessInput,
    handleCanvasClick
  };

  return (
    <ColorPickerContext.Provider value={value}>
      {children}
    </ColorPickerContext.Provider>
  );
}

export function useColorPicker() {
  const context = useContext(ColorPickerContext);
  if (context === undefined) {
    throw new Error('useColorPicker must be used within a ColorPickerProvider');
  }
  return context;
}
