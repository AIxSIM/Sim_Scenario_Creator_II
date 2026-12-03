<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# cmd

## Purpose
CLI 명령어 도구 모음. SALT 시뮬레이터용 XML 변환, 시군구 데이터 필터링 등 데이터 가공 작업 수행.

## Key Files
| File | Description |
|------|-------------|
| `config.ts` | CLI 설정 및 환경 변수 |
| `gen_salt_conn_tss_cli.ts` | SALT connection/TSS XML 생성 |
| `gen_salt_link_cli.ts` | SALT link XML 생성 |
| `gen_salt_node_cli.ts` | SALT node XML 생성 |
| `json_link_to_salt_xml_link.ts` | JSON link → SALT XML link 변환 |
| `json_node_to_salt_xml.ts` | JSON node → SALT XML 변환 |
| `utils.ts` | 공통 CLI 유틸리티 |
| `test.ts` | 테스트 스크립트 |
| `README.md` | CLI 도구 사용법 |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `old/` | **DEPRECATED** — 이전 버전 CLI 명령어 (수정 금지) |

## For AI Agents

### Working In This Directory
- `old/` 디렉토리 내 파일은 수정하지 말 것 (deprecated)
- TypeScript 파일로 Node.js 환경에서 직접 실행
- Nuxt 의존성 없음 — 독립 실행형 스크립트

<!-- MANUAL: -->
