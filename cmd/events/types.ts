export interface SaltEventTarget {
  id: string;
  state: string;
  edges: string;
  capacity?: number;
}

export interface SaltUturnConnection {
  from: string;
  to: string;
  fromLane: number;
  toLane: number;
}
