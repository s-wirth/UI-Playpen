export interface Color {
  hex: string;
  name?: string;
}

export interface HSB {
  hue: number;
  saturation: number;
  brightness: number;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  hue: number;
  saturation: number;
  lightness: number;
}
