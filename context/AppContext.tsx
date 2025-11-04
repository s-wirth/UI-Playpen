'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppContextType, AppState, AppAction, ColorScheme, ColorCollection } from '@/types/AppContext';

const defaultColorScheme: ColorScheme = {
  primary: '#3b82f6',
  secondary: '#8b5cf6',
  accent: '#ec4899',
  background: '#1f2937',
  text: '#f9fafb'
};

const initialState: AppState = {
  colorScheme: defaultColorScheme,
  collections: [
    { name: 'Collection 1', colors: {} },
    { name: 'Collection 2', colors: {} },
    { name: 'Collection 3', colors: {} }
  ],
  activeCollection: 'Collection 1'
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_COLOR_SCHEME':
      return {
        ...state,
        colorScheme: action.payload
      };

    case 'UPDATE_COLOR':
      return {
        ...state,
        colorScheme: {
          ...state.colorScheme,
          [action.payload.key]: action.payload.color
        }
      };

    case 'ADD_COLOR_TO_COLLECTION': {
      const { collectionName, colorName, color } = action.payload;
      return {
        ...state,
        collections: state.collections.map((col) =>
          col.name === collectionName
            ? { ...col, colors: { ...col.colors, [colorName]: color } }
            : col
        )
      };
    }

    case 'REMOVE_COLOR_FROM_COLLECTION': {
      const { collectionName, colorName } = action.payload;
      return {
        ...state,
        collections: state.collections.map((col) => {
          if (col.name === collectionName) {
            const { [colorName]: removed, ...remainingColors } = col.colors;
            return { ...col, colors: remainingColors };
          }
          return col;
        })
      };
    }

    case 'RENAME_COLOR_IN_COLLECTION': {
      const { collectionName, oldName, newName } = action.payload;
      return {
        ...state,
        collections: state.collections.map((col) => {
          if (col.name === collectionName && col.colors[oldName]) {
            const color = col.colors[oldName];
            const { [oldName]: removed, ...remainingColors } = col.colors;
            return { ...col, colors: { ...remainingColors, [newName]: color } };
          }
          return col;
        })
      };
    }

    case 'SET_ACTIVE_COLLECTION':
      return {
        ...state,
        activeCollection: action.payload
      };

    case 'CREATE_COLLECTION': {
      const newCollection: ColorCollection = {
        name: action.payload,
        colors: {}
      };
      return {
        ...state,
        collections: [...state.collections, newCollection]
      };
    }

    case 'DELETE_COLLECTION':
      return {
        ...state,
        collections: state.collections.filter((col) => col.name !== action.payload),
        activeCollection: state.activeCollection === action.payload
          ? state.collections[0]?.name || ''
          : state.activeCollection
      };

    case 'RENAME_COLLECTION': {
      const { oldName, newName } = action.payload;
      return {
        ...state,
        collections: state.collections.map((col) =>
          col.name === oldName ? { ...col, name: newName } : col
        ),
        activeCollection: state.activeCollection === oldName ? newName : state.activeCollection
      };
    }

    default:
      return state;
  }
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Helper methods
  const setColorScheme = (scheme: ColorScheme) => {
    dispatch({ type: 'SET_COLOR_SCHEME', payload: scheme });
  };

  const updateColor = (key: keyof ColorScheme, color: string) => {
    dispatch({ type: 'UPDATE_COLOR', payload: { key, color } });
  };

  const addColorToCollection = (collectionName: string, color: string, colorName?: string) => {
    const name = colorName || color;
    dispatch({ type: 'ADD_COLOR_TO_COLLECTION', payload: { collectionName, colorName: name, color } });
  };

  const removeColorFromCollection = (collectionName: string, colorName: string) => {
    dispatch({ type: 'REMOVE_COLOR_FROM_COLLECTION', payload: { collectionName, colorName } });
  };

  const renameColorInCollection = (collectionName: string, oldName: string, newName: string) => {
    dispatch({ type: 'RENAME_COLOR_IN_COLLECTION', payload: { collectionName, oldName, newName } });
  };

  const setActiveCollection = (name: string) => {
    dispatch({ type: 'SET_ACTIVE_COLLECTION', payload: name });
  };

  const createCollection = (name: string) => {
    dispatch({ type: 'CREATE_COLLECTION', payload: name });
  };

  const deleteCollection = (name: string) => {
    dispatch({ type: 'DELETE_COLLECTION', payload: name });
  };

  const renameCollection = (oldName: string, newName: string) => {
    dispatch({ type: 'RENAME_COLLECTION', payload: { oldName, newName } });
  };

  const getCollection = (name: string): ColorCollection | undefined => {
    return state.collections.find((col) => col.name === name);
  };

  const getAllCollections = (): ColorCollection[] => {
    return state.collections;
  };

  const getState = (): AppState => {
    return state;
  };

  const value: AppContextType = {
    state,
    dispatch,
    setColorScheme,
    updateColor,
    addColorToCollection,
    removeColorFromCollection,
    renameColorInCollection,
    setActiveCollection,
    createCollection,
    deleteCollection,
    renameCollection,
    getCollection,
    getAllCollections,
    getState
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
