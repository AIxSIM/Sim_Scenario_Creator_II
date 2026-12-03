import {
  IFeature,
  IFeatureLinkCreation,
  IFeatureLinkResponse,
  IFeatureNodeCreation,
  IFeatureNodeResponse,
  IGeojson,
} from "../interfaces/geojson";
import { ILink } from "../interfaces/link";
import { INode } from "../interfaces/node";

export interface IConverter<Entity> {
  toFeatures(entities: Entity[]): IFeature[];
  toEntities(geojson: IGeojson<IFeature>): Entity[];
}

abstract class AbsConverter<Entity> implements IConverter<Entity> {
  abstract toFeatures(entities: Entity[]): IFeature[];
  abstract toEntities(geojson: IGeojson<IFeature>): Entity[];

  protected getDongCd(feature: IFeature) {
    return Number(
      `${
        feature.properties.SIGU_CD
      }${feature.properties.DONG_CD.toString().padStart(3, "0")}`
    );
  }
}

export class LinkConverter extends AbsConverter<ILink> {
  toFeatures(links: ILink[]): IFeatureLinkResponse[] {
    return links.map((link) => ({
      type: "Feature",
      properties: {
        LINK_ID: link.ID,
        F_NODE: link.FROM_NODE,
        T_NODE: link.TO_NODE,
        LANES: link.NUMLANES,
        SIGU_CD: String(link.DONG_CD).slice(0, 5),
        DONG_CD: String(link.DONG_CD % 1000),
      },
      geometry: {
        type: "LineString",
        coordinates: this.shapeToGeometry(link.SHAPE),
      },
    }));
  }

  toEntities(geojson: IGeojson<IFeatureLinkCreation>): ILink[] {
    return geojson.features.map((feature) => {
      const shape = this.geometryToShape(feature);
      return {
        ID: feature.properties.LINK_ID,
        FROM_NODE: feature.properties.F_NODE,
        TO_NODE: feature.properties.T_NODE,
        NUMLANES: feature.properties.LANES,
        SHAPE: shape,
        DONG_CD: this.getDongCd(feature),
      };
    });
  }

  private geometryToShape(featureMultiLineString: IFeatureLinkCreation) {
    return `LINESTRING(${featureMultiLineString.geometry.coordinates
      .flat()
      .map(([lat, lon]) => `${lon} ${lat}`)
      .join(",")})`;
  }

  private shapeToGeometry(shape: string): [number, number][] {
    if (!shape.startsWith("LINESTRING")) throw new Error("invalid shape");
    return shape
      .replace(/[^\d.,\s-]+/g, "")
      .split(",")
      .map((strCoordinate) => {
        const [strLon, strLat] = strCoordinate.split(" ");
        return [Number(strLat), Number(strLon)];
      });
  }
}

export class NodeConverter extends AbsConverter<INode> {
  toFeatures(nodes: INode[]): IFeatureNodeResponse[] {
    return nodes.map((node) => ({
      type: "Feature",
      properties: {
        NODE_ID: node.ID,
        SIGU_CD: String(node.DONG_CD).slice(0, 5),
        DONG_CD: node.DONG_CD % 1000,
        NODE_TYPE: node.NODETYPE + "",
      },
      geometry: {
        type: "Point",
        coordinates: this.shapeToGeometry(node.SHAPE),
      },
    }));
  }

  toEntities(geojson: IGeojson<IFeatureNodeCreation>): INode[] {
    return geojson.features.map((feature) => {
      const shape = this.geometryToShape(feature);
      return {
        ID: feature.properties.NODE_ID,
        X: feature.geometry.coordinates[1],
        Y: feature.geometry.coordinates[0],
        Z: 0.0,
        SHAPE: shape,
        DONG_CD: this.getDongCd(feature),
      };
    });
  }

  private geometryToShape(featurePoint: IFeatureNodeCreation) {
    const [lat, lon] = featurePoint.geometry.coordinates;
    return `POINT(${lon} ${lat})`;
  }

  private shapeToGeometry(shape: string): [number, number] {
    if (!shape.startsWith("POINT")) throw new Error("invalid shape");
    const [strLon, strLat] = shape.replace(/[^\d.,\s-]+/g, "").split(" ");
    return [Number(strLat), Number(strLon)];
  }
}
