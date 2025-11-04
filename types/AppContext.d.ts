export interface ColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
}

export interface ColorCollection {
  name: string;
  colors: { [colorName: string]: string };
}

export interface AppState {
  colorScheme: ColorScheme;
  collections: ColorCollection[];
  activeCollection: string;
}

export type AppAction =
  | { type: 'SET_COLOR_SCHEME'; payload: ColorScheme }
  | { type: 'UPDATE_COLOR'; payload: { key: keyof ColorScheme; color: string } }
  | { type: 'ADD_COLOR_TO_COLLECTION'; payload: { collectionName: string; colorName: string; color: string } }
  | { type: 'REMOVE_COLOR_FROM_COLLECTION'; payload: { collectionName: string; colorName: string } }
  | { type: 'RENAME_COLOR_IN_COLLECTION'; payload: { collectionName: string; oldName: string; newName: string } }
  | { type: 'SET_ACTIVE_COLLECTION'; payload: string }
  | { type: 'CREATE_COLLECTION'; payload: string }
  | { type: 'DELETE_COLLECTION'; payload: string }
  | { type: 'RENAME_COLLECTION'; payload: { oldName: string; newName: string } };

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;

  // Helper methods
  setColorScheme: (scheme: ColorScheme) => void;
  updateColor: (key: keyof ColorScheme, color: string) => void;
  addColorToCollection: (collectionName: string, color: string, colorName?: string) => void;
  removeColorFromCollection: (collectionName: string, colorName: string) => void;
  renameColorInCollection: (collectionName: string, oldName: string, newName: string) => void;
  setActiveCollection: (name: string) => void;
  createCollection: (name: string) => void;
  deleteCollection: (name: string) => void;
  renameCollection: (oldName: string, newName: string) => void;
  getCollection: (name: string) => ColorCollection | undefined;
  getAllCollections: () => ColorCollection[];
  getState: () => AppState;
}
