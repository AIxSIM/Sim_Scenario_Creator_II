# 프로젝트 설명: Synthetic Data Modeler

## 1. 프로젝트 개요

이 프로젝트는 Nuxt.js 3 기반의 웹 애플리케이션으로, 지도 데이터를 시각화하고 편집하는 기능을 제공합니다. 사용자는 웹 인터페이스를 통해 지도 위의 노드(Node), 링크(Edge), 연결(Connection) 등 다양한 요소를 생성하고 수정할 수 있습니다. 백엔드는 Nuxt.js의 서버 엔진(Nitro)을 사용하여 RESTful API를 제공하며, 데이터는 MongoDB 또는 파일 기반 DB(LowDB)에 저장됩니다. 또한, 다양한 데이터 포맷(GeoJSON, XML 등)을 변환하고 처리하기 위한 별도의 커맨드라인 도구(CLI)들을 포함하고 있습니다.

## 2. 기술 스택

*   **Frontend**: Nuxt.js 3, Vue.js 3, TypeScript, Tailwind CSS
*   **Backend**: Nuxt.js 3 Server (Nitro), TypeScript
*   **Database**: MongoDB, LowDB (JSON file-based)
*   **Map Library**: (써드파티 라이브러리 명시되지 않음, `MapView.vue` 등에서 자체 구현 추정)

## 3. 주요 기능 및 구조

### 3.1. Frontend

프론트엔드는 사용자 인터페이스와 지도 데이터 편집 로직을 담당합니다.

*   **주요 기능**:
    *   **지도 편집**: 지도 데이터를 시각적으로 편집하는 핵심 기능입니다. 사용자는 노드, 링크, 차선 등을 추가, 수정, 삭제할 수 있습니다.
    *   **프로젝트 관리**: 여러 지도 데이터셋을 프로젝트 단위로 관리합니다.
    *   **사용자 인증**: 로그인/로그아웃 기능을 통해 사용자 세션을 관리합니다.
    *   **데이터 시각화**: 신호등(Signal), 이벤트(Event) 등 지도 관련 데이터를 시각적으로 표현합니다.

*   **주요 파일 및 디렉토리**:
    *   `pages/maps/[id].vue`: 동적 라우트를 이용한 메인 지도 편집 페이지입니다.
    *   `components/MapView.vue`: 지도 렌더링 및 상호작용을 담당하는 핵심 컴포넌트입니다.
    *   `mapeditor/`: 지도 편집과 관련된 대부분의 비즈니스 로직이 포함된 디렉토리입니다. (e.g., `map.manager.ts`, `node.manager.ts`, `edge.utils.ts`)
    *   `composables/`: `useMap`, `useNode` 등 상태 관리 및 재사용 가능한 로직들을 모아둔 디렉토리입니다.
    *   `store/`: `auth.ts`, `project.ts` 등 Pinia 또는 Vuex를 이용한 전역 상태 관리 로직이 위치합니다.
    *   `app.vue`: Nuxt.js 애플리케이션의 진입점 역할을 하는 최상위 컴포넌트입니다.

### 3.2. Backend

백엔드는 API 서버 역할을 하며, 데이터베이스와의 통신, 비즈니스 로직 처리, 사용자 인증 등을 담당합니다. Nuxt.js의 `server/` 디렉토리 구조를 따릅니다.

*   **주요 기능**:
    *   **RESTful API 제공**: 지도 데이터(노드, 링크, 신호등 등)에 대한 CRUD API를 제공합니다.
    *   **데이터 영속성**: MongoDB 또는 LowDB를 사용하여 데이터를 저장하고 조회합니다.
    *   **데이터 생성 및 변환**: 요청에 따라 연결 정보(Connection)나 신호(Signal) 데이터를 생성합니다.

*   **주요 파일 및 디렉토리**:
    *   `server/api/`: API 엔드포인트 정의 파일들이 위치합니다. 각 파일은 HTTP 메서드(e.g., `index.get.ts`, `[id].post.ts`)에 따라 라우팅됩니다.
    *   `server/models/`: Mongoose 스키마 등 데이터베이스 모델을 정의합니다.
    *   `server/services/`: 데이터베이스 조회, 생성 등 실제 비즈니스 로직을 처리하는 서비스 클래스 또는 함수가 위치합니다.
    *   `server/plugins/`: `mongodb.ts`, `lowdb.ts` 등 서버 시작 시 실행되어야 하는 플러그인(DB 연결 등)을 설정합니다.
    *   `server/utils/`: 데이터 변환(`converter.ts`), 암호화(`password.ts`) 등 서버 전반에서 사용되는 유틸리티 함수를 포함합니다.

### 3.3. Tooling & Data Processing

`cmd/`와 `connector/` 디렉토리에는 독립적으로 실행 가능한 스크립트들이 포함되어 있어, 데이터 마이그레이션, 변환, 생성 등의 작업을 수행합니다.

*   **주요 기능**:
    *   **데이터 변환**: GeoJSON, XML 등 다양한 포맷의 지도 데이터를 상호 변환합니다.
    *   **데이터 생성**: 특정 규칙에 따라 교차로의 연결 정보(Connection) 및 신호(TSS) 데이터를 자동으로 생성합니다.
    *   **데이터베이스 연동**: CLI 환경에서 데이터베이스에 데이터를 직접 가져오거나 내보냅니다.

*   **주요 파일 및 디렉토리**:
    *   `cmd/`: `geojson_to_xml.ts`, `filter_by_sigungu.ts` 등 특정 목적을 가진 단일 실행 스크립트들이 위치합니다.
    *   `connector/`: `generate.ts`, `cli_import.ts` 등 데이터 생성 및 DB 연동과 관련된 보다 복잡한 로직을 포함합니다.
    *   `connector/congen/`, `connector/signalgen/`: 각각 연결(Connection) 및 신호(Signal) 생성 알고리즘을 구현한 모듈입니다.
