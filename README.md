# 여행 지도

여행지를 고르고, 식당·카페·놀거리를 골라 일차와 시간대별 일정에 담는 프로그램입니다.
네이버 지도는 웹에 올린 주소에서만 나오고, 파일을 바로 열면 약도가 나옵니다.

## 파일

| 파일 | 하는 일 | 고칠 일 |
|---|---|---|
| `data.js` | 여행지, 장소, 분류, 네이버 Client ID | 자주 |
| `style.css` | 색과 배치 | 가끔 |
| `app.js` | 버튼, 저장, 입력 창 | 기능 추가할 때 |
| `map.js` | 지도와 마인드맵 그리기 | 기능 추가할 때 |
| `land.js` | 약도 밑그림 | 없음 |

## GitHub Pages에 올리기

1. GitHub에서 새 저장소 `travel-guide`를 Public으로 만듭니다.
2. **Add file > Upload files**로 이 폴더 안의 파일을 모두 올립니다.
3. **Settings > Pages**에서 Branch를 `main`, 폴더를 `/ (root)`로 고르고 저장합니다.
4. 잠시 뒤 `https://jjhh29792979-sys.github.io/travel-guide/`가 열립니다.

Public 저장소의 내용은 누구나 볼 수 있습니다. `data.js`에는 여행 날짜와 일정이 들어 있습니다. 알리고 싶지 않은 내용은 `data.js`에서 지우고 화면에서 직접 넣으세요. 그러면 내 브라우저에만 저장됩니다.

## 네이버 지도 연결

Client ID는 `data.js`에 들어 있습니다. 콘솔에서 두 가지만 확인하세요.

1. Maps > Application에서 **Dynamic Map**과 **Geocoding**이 체크되어 있는지
2. Web 서비스 URL에 `http://jjhh29792979-sys.github.io`가 있는지

**Client Secret은 어디에도 넣지 않습니다.**

## 바이브 코딩용 요청 예시

- "data.js에 부산 2박 3일 여행을 추가해 줘. 해산물은 빼고."
- "CATEGORIES에 '쇼핑' 분류를 추가하고 색은 분홍으로 해 줘."
- "장소마다 별점을 1~5로 매기고, 별점 높은 순으로 보게 해 줘."
- "일정 항목에 예상 비용 칸을 넣고 합계를 보여 줘. PDF에도 나오게."
- "저장을 localStorage 대신 구글 스프레드시트와 앱스크립트로 바꿔 줘."

약도 자료: 통계청 행정경계(2018), southkorea/southkorea-maps. 일부 위치: OpenStreetMap contributors.
