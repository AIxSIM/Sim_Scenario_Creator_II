export interface IGeojson<Feature extends IFeature> {
  type: "FeatureCollection";
  name: string;
  crs: {
    type: "name";
    properties: { name: "urn:ogc:def:crs:OGC:1.3:CRS84" };
  };
  features: Feature[];
}

export interface IFeature {
  type: "Feature";
  properties: { [k: string]: any };
  geometry: IGeometryMultiLineString | IGeometryLineString | IGeometryPoint;
}

export interface IFeatureLinkCreation extends IFeature {
  properties: {
    LINK_ID: string;
    F_NODE: string;
    T_NODE: string;
    LANES: number;
    ROAD_RANK: string;
    ROAD_TYPE: string;
    ROAD_NO: string;
    ROAD_NAME: string;
    ROAD_USE: string;
    MULTI_LINK: string;
    CONNECT: string;
    MAX_SPD: number;
    REST_VEH: string;
    REST_W: number;
    REST_H: number;
    "C-ITS": string;
    LENGTH: number;
    UPDATEDATE: string;
    REMARK: any;
    HIST_TYPE: string;
    HISTREMARK: any;
    SIGU_CD: string;
    DONG_CD: number;
  };
  geometry: IGeometryMultiLineString;
}

export interface IFeatureLinkResponse extends IFeature {
  properties: {
    LINK_ID: string;
    F_NODE: string;
    T_NODE: string;
    LANES: number;
    ROAD_RANK?: string;
    ROAD_TYPE?: string;
    ROAD_NO?: string;
    ROAD_NAME?: string;
    ROAD_USE?: string;
    MULTI_LINK?: string;
    CONNECT?: string;
    MAX_SPD?: number;
    REST_VEH?: string;
    REST_W?: number;
    REST_H?: number;
    "C-ITS"?: string;
    LENGTH?: number;
    UPDATEDATE?: string;
    REMARK?: null;
    HIST_TYPE?: string;
    HISTREMARK?: null;
    SIGU_CD: string;
    DONG_CD: string;
  };
  geometry: IGeometryLineString;
}

export interface IFeatureNodeCreation extends IFeature {
  properties: {
    NODE_ID: string;
    NODE_TYPE: string;
    NODE_NAME: string;
    TURN_P: string;
    UPDATEDATE: string;
    REMARK?: null;
    HIST_TYPE: string;
    HISTREMARK?: null;
    SIGU_CD: string;
    DONG_CD: number;
  };
  geometry: IGeometryPoint;
}
export interface IFeatureNodeResponse extends IFeature {
  properties: {
    NODE_ID: string;
    NODE_TYPE?: string;
    NODE_NAME?: string;
    TURN_P?: string;
    UPDATEDATE?: string;
    REMARK?: null;
    HIST_TYPE?: string;
    HISTREMARK?: null;
    SIGU_CD: string;
    DONG_CD: number;
  };
  geometry: IGeometryPoint;
}

interface IGeometryMultiLineString {
  type: "MultiLineString";
  coordinates: Array<Array<[number, number]>>;
}

interface IGeometryLineString {
  type: "LineString";
  coordinates: Array<[number, number]>;
}

interface IGeometryPoint {
  type: "Point";
  coordinates: [number, number];
}
