'use client';

import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { useColorPicker } from './ColorPickerContext';

export default function ColorCollections() {
  const { state } = useAppContext();
  const { loadColor } = useColorPicker();
  const [collapsedCollections, setCollapsedCollections] = useState<Set<string>>(new Set());

  const toggleCollection = (collectionName: string) => {
    const newCollapsed = new Set(collapsedCollections);
    if (newCollapsed.has(collectionName)) {
      newCollapsed.delete(collectionName);
    } else {
      newCollapsed.add(collectionName);
    }
    setCollapsedCollections(newCollapsed);
  };

  return (
    <div className="lg:col-span-2 space-y-4">
      {state.collections.map((collection) => (
        <div key={collection.name} className="border border-gray-700 rounded-lg">
          <button
            onClick={() => toggleCollection(collection.name)}
            className="w-full flex items-center justify-between p-4 hover:bg-gray-750 transition-colors"
          >
            <span className="font-semibold text-gray-100">{collection.name}</span>
            <span className="text-gray-400">
              {collapsedCollections.has(collection.name) ? '▶' : '▼'}
            </span>
          </button>

          {!collapsedCollections.has(collection.name) && (
            <div className="p-4 pt-0">
              {Object.keys(collection.colors).length === 0 ? (
                <p className="text-gray-500 text-center py-4 text-sm">No colors saved</p>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(collection.colors).map(([colorName, color]) => (
                    <div
                      key={colorName}
                      className="aspect-square rounded-lg border-2 border-gray-600 cursor-pointer hover:scale-105 transition-transform"
                      style={{ backgroundColor: color }}
                      onClick={() => loadColor(color)}
                      title={`${colorName}: ${color}`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
