<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# lowdb

## Purpose
LowDB 기반 플랫 파일 데이터베이스 서비스. 각 엔티티별로 BaseDb 클래스를 상속받은 Db 클래스로 구현.

## Key Files
| File | Description |
|------|-------------|
| `basedb.ts` | BaseDb 추상 클래스 — 공통 CRUD 연산 정의 |
| `index.ts` | LowDB 서비스 메인 인덱스 |
| `types.ts` | LowDB 관련 타입 정의 |
| `agentdb.ts` | Agent 데이터 액세스 (BaseDb 상속) |
| `agentstartareadb.ts` | Agent Start Area 데이터 액세스 |
| `eventareadb.ts` | Event Area 데이터 액세스 |
| `scenarios.ts` | 시나리오 데이터 액세스 |
| `scenario_events.ts` | 시나리오 이벤트 데이터 액세스 |
| `shelter.ts` | 대피소 데이터 액세스 |

## For AI Agents

### Working In This Directory
- `BaseDb` 추상 클래스를 상속받는 Repository 패턴 사용
- 각 엔티티는 `volume/db/{entity}.json` 파일에 저장
- JSON 플랫 파일 — 트랜잭션 없음, 단순 CRUD에 적합

<!-- MANUAL: -->
