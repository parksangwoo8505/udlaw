# udlaw.kr — 법무법인 의담 홈페이지

GitHub Pages가 이 저장소의 `gh-pages` 브랜치를 그대로 게시합니다. 빌드 과정은 없습니다(정적 파일). 수정하면 `main`과 `gh-pages` 둘 다 올립니다.

| 주소 | 파일 |
| --- | --- |
| / | index.html |
| /about | about.html |
| /lawyers | lawyers.html |
| /park-sangwoo | park-sangwoo.html |
| /family, /criminal, /civil, /administrative | 업무분야 페이지 |
| /debt | debt.html (채권추심, 나중에 별도 도메인으로 옮길 예정) |
| /column, /column-*.html | 칼럼 목록과 칼럼 글 |
| /case | 성공사례 작성 틀 (검색 제외, 메뉴에 없음) |
| /press | press.html |
| /privacy | privacy.html |

- 공통 스크립트: `js/site.js` (휴대폰 메뉴, 상담 신청 전송, 소멸시효 계산기)
- 상담 신청 연동: `js/site.js`의 `ENDPOINT`에 구글 Apps Script 웹 앱 주소를 넣습니다.
- 이미지: `img/`
- 검색: `sitemap.xml`, `robots.txt`
