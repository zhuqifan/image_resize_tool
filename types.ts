export interface ImageDimensions {
  width: number;
  height: number;
}

export enum ResizeMode {
  PERCENTAGE = 'PERCENTAGE',
  PIXELS = 'PIXELS',
}

export interface ProcessedImage {
  blob: Blob;
  url: string;
  dimensions: ImageDimensions;
  sizeBytes: number;
}