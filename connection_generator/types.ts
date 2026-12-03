export interface Connection {
  from: string;
  to: string;
  fromLane: number;
  toLane: number;
  linkIndex?: number;
}

export interface GeoJsonFeature {
  type: string;
  geometry: {
    type: string;
    coordinates: any;
  };
  properties: Record<string, any>;
}

export interface GeoJson {
  type: string;
  features: GeoJsonFeature[];
}
