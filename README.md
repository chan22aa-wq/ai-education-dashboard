# AI 상생협업 교육 운영 대시보드

Cloudflare Pages + GitHub 배포용 React/Vite 프로젝트입니다.

## 1. 로컬 실행

```bash
npm install
npm run dev
```

## 2. 빌드 확인

```bash
npm run build
```

## 3. Cloudflare Pages 설정값

- Framework preset: `Vite`
- Build command: `npm run build`
- Build output directory: `dist`

## 4. 데이터 수정 위치

운영 데이터는 아래 파일을 수정하면 됩니다.

```text
public/data/dashboard_data.json
```

수정 후 GitHub에 반영하면 Cloudflare Pages가 자동으로 다시 배포합니다.

## 5. 데이터 구조

### sessions
회차별 교육 실적입니다. `people`, `satisfaction`, `questions`, `complaints`, `aiImprove` 중 하나라도 값이 있으면 진행완료로 표시됩니다.

### issueDetails
질의응답/불만사항 상세내역입니다. `sessionId`로 회차와 연결됩니다.

### manualKpis
우수사례, 라이브 송출, 콘텐츠 제작 등 수동 입력 KPI입니다.

### venues
지역별 지도 마커 위치입니다. `x`, `y`는 지도 박스 내 상대 위치(%)입니다.
