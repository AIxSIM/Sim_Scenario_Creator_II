export interface INode {
  ID: string;
  X: number | null;
  Y: number | null;
  Z: 0.0 | null;
  NODETYPE?: string | null;
  TLTYPE?: string | null;
  TL?: string | null;
  RADIUS?: 1.5 | null;
  KEEPCLEAR?: boolean | null;
  SGG_CD?: string | null;
  DONG_CD: number;
  SHAPE: string;
}
