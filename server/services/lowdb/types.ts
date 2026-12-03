interface Region {
  code: string;
  name: string;
}

interface AgentStartArea {
  id: string;
  center: Coordinate;
  radius: number;
  width?: number;
  height?: number;
  coordinates?: any;
  type?: "circle" | "polygon" | "ellipse";
  name?: string;
  projectId: string;
  created?: string;
  role: string;
  area?: any;
}

interface ScenarioEvent {
  id: string;
  scenarioId: string;
  title: string; // 시나리오명
  eventType?:
    | "road_management"
    | "road_control"
    | "exception_management"
    | "traffic_demand_management"; // 이벤트 유형
  description?: string; // 시나리오 설명
  creator: string; // 생성자
  created: string; // 생성일
  startDate?: string; // 시나리오 시작일
  endDate?: string; // 시나리오 종료일
  startTime?: string;
  endTime?: string;
  regions: Region[]; // 타겟 지역
  mapCenter: Coordinate; // 중심 좌표
  network?: {
    nodes: any[];
    links: any[];
  };
  agentStartArea?: AgentStartArea[];
}

interface Coordinate {
  x: number;
  y: number;
}

interface Shelter {
  id?: string;
  name: string; // 환경 이름
  description?: string; // 환경 설명
  capacity: number;
  coordinates: Coordinate | null;
  created?: string; // 생성일
  creator?: string; // 생성자
  projectId: string; // 연결된 프로젝트 ID
  linkIds: string[];
}

interface Coordinate {
  x: number;
  y: number;
}

interface Event {
  id: string;
  name: string; // 이벤트 제목
  description?: string; // 이벤트 설명
  radius: number; // unit: meter
  width?: number;
  height?: number;
  center?: Coordinate;
  coordinates?: any;
  eventAreaType: "circle" | "polygon" | "ellipse";
  eventType:
    | "nuclear_accident"
    | "flooding"
    | "traffic_accident"
    | "road_construction"
    | "large_event"
    | "new_infrastructure";
  startDateTime: string;
  endDateTime: string;
  created: string; // 생성일
  creator: string; // 생성자
  projectId: string; // 연결된 프로젝트 ID
  blockedEdges?: string[];
  insideEdges?: string[];
  scenarioId: string;
  eventId: string;
  areaId: string;
}

// interface Origin {
//   linkId?: string;
//   agentStartArea?: String;
//   dongCode?: string;
//   dongName?: string;
// }

interface Agent {
  id?: number;
  scenarioId: string;
  eventId: string;
  name: string;
  description: string;
  volume: number;
  duration: number;
  start: any;
  end: any;
  startTime: string;
  endTime: string;
}

interface Road {
  projectId: string;
  links: any[];
}

interface Scenario {
  id: string;
  name: string;
  description?: string;
  startDate?: string; // 시나리오 시작일시
  endDate?: string; // 시나리오 종료일시
  scenarioIds: string[]; // 시나리오 ID 목록
  eventType?: "nuclear" | "flooding" | "traffic"; // 사건유형
  created?: string;
  regions: string[];
}

type Data = {
  scenario_events: ScenarioEvent[];
  scenarios: Scenario[];
  shelters: Shelter[];
  eventareas: Event[];
  agentstartareas: AgentStartArea[];
  agents: Agent[];
  roads: Road[];
};

type CreateScenarioEventInput = Omit<ScenarioEvent, "id" | "created">;
type CreateScenarioInput = Omit<Scenario, "id" | "created">;
type CreateShelterInput = Omit<Shelter, "id" | "created">;
type CreateEventInput = Omit<Event, "id" | "created">;
type CreateAgentInput = Omit<Agent, "id" | "created">;
type CreateAgentStartAreaInput = Omit<AgentStartArea, "id" | "created">;

// export {
//   Project,
//   Shelter,
//   Event,
//   Agent,
//   Origin,
//   CreateProjectInput,
//   CreateShelterInput,
//   CreateEventInput,
//   CreateAgentInput,
//   Data,
//   Road,
// };

export type {
  ScenarioEvent,
  Scenario,
  Shelter,
  Event,
  Agent,
  AgentStartArea,
  // Origin,
  CreateScenarioEventInput,
  CreateScenarioInput,
  CreateShelterInput,
  CreateEventInput,
  CreateAgentInput,
  CreateAgentStartAreaInput,
  Data,
  Road,
};
