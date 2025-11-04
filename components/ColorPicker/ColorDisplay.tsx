'use client';

import React from 'react';
import { useColorPicker } from './ColorPickerContext';

export default function ColorDisplay() {
  const {
    hue,
    saturation,
    brightness,
    selectedColor,
    copyToClipboard,
    handleHexInput,
    handleHueInput,
    handleSaturationInput,
    handleBrightnessInput
  } = useColorPicker();

  return (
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
  );
}
