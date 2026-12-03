# 개요

복합 예외상황 시나리오 생성도구

## 사전 설치

- Node v24.13.1

## 주요 기능

- 교차로, 도로 생성 및 편집
- 교차로의 커넥션 생성 및 편집
- 교차로의 신호 생성 및 편집
- SALT 시뮬레이터용 입력파일 생성

## 볼륨 디렉토리 구조

볼륨은 시나리오 생성도구가 사용하는 데이터 저장을 위한 디렉토리 경로이다.

### ./volume/data/

공통 데이터 자장위치로 노드, 엣지, 행정동 정보 등 앱 전반에 걸쳐 사용되는 데이터 저장

- edge.xml
- node.xml
- connection.xml
- tss.xml
- links.geojson
- nodes.geojson
- sigungu.geojson
- dong.geojson

### ./volume/db/

앱이 사용하는 데이터베이스 파일 저장 위치

- agents.json
- agentstartareas.json
- eventareas.json
- scenario_events.json
- scenarios.json
- shelters.json

### ./volume/scenarios

개별 시나리오별로 관리해야 할 데이터 저장 위치 UUID 는 시나리오 아이디를 의미한다.

- {UUID}/connections.json
- {UUID}/edges.json
- {UUID}/nodes.json
- {UUID}/signals.json
- {UUID}/oneway.json
- {UUID}/agentareas.json
- {UUID}/accesscontrols.json

## 의존성 설치

```bash
# npm
npm install

```

## 개발서버 실행

```bash
# npm
npm run dev

```

## 배포용 빌드

```bash
# npm
npm run build

```

- 생성된 .output 디렉토리를 타켓 서버의 설치 위치에 복사한다.
  
## 배포용 실행

아래 명령을 이용해서 서버를 실행한다.

```sh
node .output/server/index.js
```
