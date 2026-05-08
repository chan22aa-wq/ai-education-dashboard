# Cloudflare Pages 배포 순서

## 1. GitHub 저장소 생성

GitHub에서 새 저장소를 만듭니다.

예시 저장소명:

```text
ai-education-dashboard
```

## 2. ZIP 압축 해제 후 파일 업로드

압축을 풀고, 안의 전체 파일을 GitHub 저장소에 업로드합니다.

## 3. Cloudflare Pages 연결

Cloudflare 접속 후:

```text
Workers & Pages → Create application → Pages → Connect to Git
```

GitHub 저장소를 선택합니다.

## 4. 빌드 설정

```text
Framework preset: Vite
Build command: npm run build
Build output directory: dist
```

## 5. 배포 완료

배포가 끝나면 `*.pages.dev` 형태의 링크가 발급됩니다.
이 링크를 공유하면 누구나 대시보드를 볼 수 있습니다.

## 6. 운영 데이터 업데이트

아래 파일을 수정합니다.

```text
public/data/dashboard_data.json
```

수정 후 GitHub에 Commit하면 같은 링크에서 자동으로 최신 데이터가 반영됩니다.
