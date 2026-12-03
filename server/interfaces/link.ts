export interface ILink {
  ID: string
  FROM_NODE: string
  TO_NODE: string
  PRIORITY?: number | null
  NUMLANES: number
  SPEED?: number | null
  SPREADTYPE?: string | null
  SGG_CD?: string | null
  DONG_CD: number
  SHAPE: string
  EDGE_LEN?: number | null
  POCKET_TYPE?: string | null
  LEFT_POCKET?: string | null
  RIGHT_POCKET?: string | null
}
