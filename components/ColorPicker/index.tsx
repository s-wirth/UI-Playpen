'use client';

import React from 'react';
import { ColorPickerProvider, useColorPicker } from './ColorPickerContext';
import { useAppContext } from '@/context/AppContext';
import ColorPickerWheel from './ColorPickerWheel';
import ColorDisplay from './ColorDisplay';
import ColorCollections from './ColorCollections';

interface ColorPickerProps {
  title?: string;
  onColorChange?: (color: string) => void;
}

function ColorPickerContent() {
  const { generateRandomColor, selectedColor } = useColorPicker();
  const { state, addColorToCollection, setActiveCollection } = useAppContext();

  const handleSaveColor = () => {
    addColorToCollection(state.activeCollection, selectedColor);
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
            onClick={handleSaveColor}
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-all"
          >
            Save
          </button>
          <select
            value={state.activeCollection}
            onChange={(e) => setActiveCollection(e.target.value)}
            className="px-4 py-2 bg-gray-700 text-gray-100 rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
          >
            {state.collections.map((collection) => (
              <option key={collection.name} value={collection.name}>
                {collection.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Body */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <ColorPickerWheel />
        <ColorDisplay />
        <ColorCollections />
      </div>
    </div>
  );
}

export default function ColorPicker({ title, onColorChange }: ColorPickerProps) {
  return (
    <ColorPickerProvider onColorChange={onColorChange}>
      <ColorPickerContent />
    </ColorPickerProvider>
  );
}
