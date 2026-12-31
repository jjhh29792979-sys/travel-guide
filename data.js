// 여행 데이터. 여행지와 장소의 기본값은 이 파일에서 고칩니다.
// approx:true 는 "대략 위치". 네이버 지도가 연결되면 주소로 정확히 다시 찾습니다.
const NAVER_CLIENT_ID = "furgk844ke";   // 공개되어도 되는 Client ID. Client Secret은 넣지 마세요.

const CATEGORIES = {
  meal: { name: "식당",    color: "#e8590c", slot: "점심" },
  cafe: { name: "카페",    color: "#8f5b34", slot: "오후" },
  spot: { name: "놀거리",  color: "#087f5b", slot: "오후" },
  beer: { name: "술·안주", color: "#6741d9", slot: "밤" },
  stay: { name: "숙소",    color: "#1b64da", slot: "밤" }
};
const SLOTS = ["아침", "오전", "점심", "오후", "저녁", "밤"];
// 시간대마다 드롭다운에서 먼저 보여 줄 분류
const SLOT_FIRST = { "아침": "spot", "오전": "cafe", "점심": "meal", "오후": "spot", "저녁": "meal", "밤": "beer" };

const DEFAULT_TRIPS = [{
  id: "namhae-2027", v: 2, title: "남해", start: "2026-12-31", days: 2, center: [34.79, 127.965], zoom: 11,
  places: [
    { id: "p5", cat: "meal", name: "쿤스트라운지", lat: 34.79769, lng: 128.04284, approx: true, addr: "경남 남해군 삼동면 독일로 34", tel: "0507-1401-4058", hours: "10:00~21:00 (주문 마감 20:00)", memo: "슈바인학센, 소시지, 독일 생맥주. 바다 보이는 테라스", yt: "https://www.youtube.com/watch?v=agsxNSMCLK8" },
    { id: "p7", cat: "meal", name: "부어스트라덴", lat: 34.79764, lng: 128.04293, approx: true, addr: "경남 남해군 삼동면 독일로 33", hours: "09:00~21:00", memo: "슈바인학센, 굴라쉬, 수제 소시지", yt: "https://www.youtube.com/watch?v=9PHuGzi0wkA" },
    { id: "p6", cat: "meal", name: "크란츠러", lat: 34.7983, lng: 128.04176, approx: true, addr: "경남 남해군 삼동면 독일로 46", tel: "055-867-8382", hours: "09:00~22:00", memo: "수제버거, 소시지, 독일 맥주" },
    { id: "p8", cat: "meal", name: "완벽한인생", lat: 34.79749, lng: 128.0432, approx: true, addr: "경남 남해군 삼동면 독일로 30", tel: "055-867-0108", hours: "전화 확인", memo: "수제맥주, 석탄치킨 22,000", yt: "https://www.youtube.com/watch?v=d72_JTk6ngw" },
    { id: "p4", cat: "meal", name: "보물섬남해한우프라자", lat: 34.8325, lng: 127.8985, approx: true, addr: "경남 남해군 남해읍 스포츠로 34", tel: "055-863-9292", hours: "11:00~21:00 (14~17시 쉼, 주문 마감 20:00)", memo: "갈비살, 등심, 특수부위" },
    { id: "p3", cat: "beer", name: "꼬지사께 남해점", lat: 34.8385, lng: 127.8935, approx: true, addr: "경남 남해군 남해읍 화전로38번길 32", tel: "0507-1345-0803", hours: "저녁~01시, 전화 확인", memo: "모둠꼬치 24,900, 테바사끼 13,900" },
    { id: "p9", cat: "cafe", name: "할로브리즈", lat: 34.801, lng: 128.0475, approx: true, addr: "경남 남해군 삼동면 동부대로1122번길 131-6", tel: "0507-1464-1168", hours: "10:00~18:00 (주문 마감 17:30)", memo: "통창 바다 전망, 유자소다" },
    { id: "p12", cat: "cafe", name: "카페유자", lat: 34.823, lng: 128.03, approx: true, addr: "경남 남해군 삼동면 동부대로 1423", hours: "네이버에서 확인", memo: "한옥 카페, 유자 카스테라" },
    { id: "p10", cat: "cafe", name: "르뱅스타 독일빵집", lat: 34.7942, lng: 128.0495, approx: true, addr: "경남 남해군 삼동면 동부대로1030번길 77", hours: "네이버에서 확인", memo: "슈톨렌, 유자 파운드" },
    { id: "p1", cat: "spot", name: "물건항 해돋이", query: "물건항", lat: 34.79294, lng: 128.05454, addr: "경남 남해군 삼동면 물건리", hours: "상시", memo: "1월 1일 예상 일출 07:36" },
    { id: "p2", cat: "spot", name: "상주은모래비치", lat: 34.7215, lng: 127.9865, approx: true, addr: "경남 남해군 상주면 상주로 17", hours: "해맞이 축제 12/31 16시 ~ 1/1 10시", memo: "자정 불꽃놀이, 해맞이 행사" },
    { id: "p11", cat: "spot", name: "독일마을", lat: 34.79923, lng: 128.04013, addr: "경남 남해군 삼동면 물건리", hours: "마을은 상시, 파독전시관은 1/1 휴관", memo: "붉은 지붕과 바다 풍경" },
    { id: "p13", cat: "spot", name: "원예예술촌", lat: 34.8025, lng: 128.0365, approx: true, addr: "경남 남해군 삼동면 예술길 39", tel: "055-867-4702", hours: "09:00~18:00, 화요일 휴무", memo: "독일마을 옆 정원 마을" },
    { id: "p14", cat: "spot", name: "남해보물섬전망대", lat: 34.7698, lng: 128.0534, approx: true, addr: "경남 남해군 삼동면 동부대로 720", tel: "055-867-7202", hours: "09:00~18:00, 화요일 휴무", memo: "스카이워크 체험 13,000" },
    { id: "p15", cat: "spot", name: "설리스카이워크", lat: 34.7085, lng: 128.0222, approx: true, addr: "경남 남해군 미조면 미송로303번길 176", tel: "055-867-4252", hours: "09:00~18:00, 화요일 휴무", memo: "입장 2,000, 하늘그네 7,000" },
    { id: "p16", since: 2, cat: "stay", name: "남해의 사계", lat: 34.8123, lng: 128.0442, approx: true, addr: "경남 남해군 삼동면 동천리 814-1", hours: "12/31 낮 조회 가격", memo: "84,000원 · 여기어때 9.5 (20명) · 당일 취소 불가", book: "https://www.yeogi.com/domestic-accommodations/81574" },
    { id: "p17", since: 2, cat: "stay", name: "블루션 펜션", lat: 34.798412, lng: 128.043753, addr: "경남 남해군 삼동면 동부대로 1125-5", hours: "12/31 낮 조회 가격", memo: "120,000원 · 부킹닷컴 7.3 (24명) · 독일마을 입구", book: "https://www.booking.com/hotel/kr/bluesean-pension.html?aid=8132308&checkin=2026-12-31&checkout=2027-01-01&no_rooms=1&group_adults=2&selected_currency=KRW&label=mcp_rid-af699554e5bb558c" },
    { id: "p18", since: 2, cat: "stay", name: "독일마을 베토벤하우스", lat: 34.798615, lng: 128.039105, addr: "경남 남해군 삼동면 독일로 61-47", hours: "12/31 낮 조회 가격", memo: "240,000원 · 부킹닷컴 7.3 (19명) · 독일마을 안", book: "https://www.booking.com/hotel/kr/betobenhauseu.html?aid=8132308&checkin=2026-12-31&checkout=2027-01-01&no_rooms=1&group_adults=2&selected_currency=KRW&label=mcp_rid-af699554e5bb558c" },
    { id: "p19", since: 2, cat: "stay", name: "화이트 하우스", lat: 34.781462, lng: 127.927595, addr: "경남 남해군 이동면 미국마을길 29", hours: "12/31 낮 조회 가격", memo: "60,000원 · 부킹닷컴 후기 없음", book: "https://www.booking.com/hotel/kr/white-house-namhae-gun.html?aid=8132308&checkin=2026-12-31&checkout=2027-01-01&no_rooms=1&group_adults=2&selected_currency=KRW&label=mcp_rid-af699554e5bb558c" }
  ],
  plan: [
    { id: "i1", day: 1, slot: "밤", place: "p3", memo: "포장해서 숙소에서. 되는지 전화 먼저" },
    { id: "i2", day: 2, slot: "아침", place: "p1", memo: "07:10 도착. 영하 4도, 핫팩 챙기기" },
    { id: "i3", day: 2, slot: "오전", place: "", memo: "숙소에서 쉬기" },
    { id: "i4", day: 2, slot: "점심", place: "p5", memo: "운전하는 사람은 무알코올" },
    { id: "i5", day: 2, slot: "오후", place: "p11", memo: "" }
  ]
}];
