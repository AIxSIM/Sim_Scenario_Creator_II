# 유틸리티 명령 모음

- SALT 시뮬레이터를 위한 .xml 들을 생성한다.
- 링크(.geojson)과 노드(.geojson)을 기반으로 SALT 시뮬레이터를 위한 입력파일들을 생성한다.

## 파일

### 입력

입력 파일 목록은 다음과 같다.

- links.original.geojson
- nodes.original.geojson
- TL-NODE-Mapping_20250828.csv

### 출력

생성되는 결과 파일 목록은 다음과 같다.

- edge.xml
- node.xml
- connection.xml
- tss.xml

## 생성

- `bun` 또는 `npx tsx` 명령 사용

### edge.xml 생성

```sh
bun run ./cmd/gen_salt_link_cli.ts \
/home/modutech/Projects/synthetic-data-modeler-volume/data/links.original.geojson \
/home/modutech/Projects/synthetic-data-modeler-volume/output
```

### node.xml 생성

```sh
bun run ./cmd/gen_salt_node_cli.ts \
/home/modutech/Projects/synthetic-data-modeler-volume/data/nodes.original.geojson \
/home/modutech/Projects/synthetic-data-modeler-volume/output
```

### connection.xml, tss.xml 생성

```bash
bun run cmd/gen_salt_conn_tss_cli.ts \
/home/modutech/Projects/synthetic-data-modeler-volume/data/nodes.original.geojson \
/home/modutech/Projects/synthetic-data-modeler-volume/data/links.original.geojson \
/home/modutech/Projects/synthetic-data-modeler-volume/output
```

## 스크립트
```sh
#!/bin/bash
set -e

# === 설정 (공통 변수) ===
PROJECT_ROOT="/home/modutech/Projects/synthetic-data-modeler-volume"
DATA_DIR="$PROJECT_ROOT/data"
OUTPUT_DIR="$PROJECT_ROOT/output"
CMD_DIR="./cmd" # 프로젝트 루트 기준, bun run 실행 위치에 따라 조정

# 출력 디렉토리 보장
mkdir -p "$OUTPUT_DIR"

# 원본 데이터 파일
LINKS_GEOJSON="$DATA_DIR/links.original.geojson"
NODES_GEOJSON="$DATA_DIR/nodes.original.geojson"

# === 공통 실행 함수 ===
# 사용법: run_salt <cli 파일명> [인자들...]
run_salt() {
  local cli_file=$1
  shift
  echo "=================================================================="
  echo "[RUN] $cli_file"
  echo "      Args: $@"
  echo "=================================================================="
  
  # 시간 측정 + 실행
  time bun run "$CMD_DIR/$cli_file" "$@"
  
  if [ $? -ne 0 ]; then
    echo "[FAILED] $cli_file"
    exit 1
  fi
  echo "[DONE] $cli_file"
  echo ""
}

# === 전체 실행 ===
# 1. link 생성
run_salt "gen_salt_link_cli.ts" \
  "$LINKS_GEOJSON" \
  "$OUTPUT_DIR"

# 2. node 생성
run_salt "gen_salt_node_cli.ts" \
  "$NODES_GEOJSON" \
  "$OUTPUT_DIR"

# 3. conn_tss 생성 (nodes + links 필요)
run_salt "gen_salt_conn_tss_cli.ts" \
  "$NODES_GEOJSON" \
  "$LINKS_GEOJSON" \
  "$OUTPUT_DIR"

echo "✅ 모든 SALT 생성 작업이 완료되었습니다. Output: $OUTPUT_DIR"
```

# 지도기능 업데이트 (2026-10-15)

- ETRI 가 제공하는 xml 파일 사용
- .xml 파일에 lineoffset 이 적용되지 않아서 lineoffset 적용이 선행 되어야 함
