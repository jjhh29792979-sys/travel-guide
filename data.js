// 여행 데이터. 여행지와 장소의 기본값은 이 파일에서 고칩니다.
// rate, rateN 은 다이닝코드 별점(5점 만점)과 평가한 사람 수 (2026-12-31 확인).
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
  id: "namhae-2027", v: 5,
  removed: ["p5", "p6", "p7", "p8", "p9", "p10", "p17", "p18", "p19", "p23", "p29", "p36"],   // 별점 4점 미만이라 뺀 곳 (이미 저장된 화면에서도 정리)
  title: "남해", start: "2026-12-31", days: 2, center: [34.79, 127.965], zoom: 11,
  places: [
    { id: "p4", rate: 5.0, rateN: 1, cat: "meal", name: "보물섬남해한우프라자", lat: 34.8325, lng: 127.8985, approx: true, addr: "경남 남해군 남해읍 스포츠로 34", tel: "055-863-9292", hours: "11:00~21:00 (14~17시 쉼, 주문 마감 20:00)", memo: "갈비살, 등심, 특수부위" },
    { id: "p3", rate: 5.0, rateN: 2, cat: "beer", name: "꼬지사께 남해점", lat: 34.8385, lng: 127.8935, approx: true, addr: "경남 남해군 남해읍 화전로38번길 32", tel: "0507-1345-0803", hours: "저녁~01시, 전화 확인", memo: "모둠꼬치 24,900, 테바사끼 13,900" },
    { id: "p12", rate: 4.5, rateN: 20, cat: "cafe", name: "카페유자", lat: 34.823, lng: 128.03, approx: true, addr: "경남 남해군 삼동면 동부대로 1423", hours: "네이버에서 확인", memo: "한옥 카페, 유자 카스테라" },
    { id: "p1", cat: "spot", name: "물건항 해돋이", query: "물건항", lat: 34.79294, lng: 128.05454, addr: "경남 남해군 삼동면 물건리", hours: "상시", memo: "1월 1일 예상 일출 07:36" },
    { id: "p2", yt: "https://www.youtube.com/watch?v=2uzzGe1_uBc", cat: "spot", name: "상주은모래비치", lat: 34.7215, lng: 127.9865, approx: true, addr: "경남 남해군 상주면 상주로 17", hours: "해맞이 축제 12/31 16시 ~ 1/1 10시", memo: "자정 불꽃놀이, 해맞이 행사" },
    { id: "p11", yt: "https://www.youtube.com/watch?v=yBrUDQcp-9s", cat: "spot", name: "독일마을", lat: 34.79923, lng: 128.04013, addr: "경남 남해군 삼동면 물건리", hours: "마을은 상시, 파독전시관은 1/1 휴관", memo: "붉은 지붕과 바다 풍경" },
    { id: "p13", cat: "spot", name: "원예예술촌", lat: 34.8025, lng: 128.0365, approx: true, addr: "경남 남해군 삼동면 예술길 39", tel: "055-867-4702", hours: "09:00~18:00, 화요일 휴무", memo: "독일마을 옆 정원 마을" },
    { id: "p14", yt: "https://www.youtube.com/watch?v=oJk-HSlXSmU", cat: "spot", name: "남해보물섬전망대", lat: 34.7698, lng: 128.0534, approx: true, addr: "경남 남해군 삼동면 동부대로 720", tel: "055-867-7202", hours: "09:00~18:00, 화요일 휴무", memo: "스카이워크 체험 13,000" },
    { id: "p15", yt: "https://www.youtube.com/watch?v=0uQ-LgENG1k", cat: "spot", name: "설리스카이워크", lat: 34.7085, lng: 128.0222, approx: true, addr: "경남 남해군 미조면 미송로303번길 176", tel: "055-867-4252", hours: "09:00~18:00, 화요일 휴무", memo: "입장 2,000, 하늘그네 7,000" },
    { id: "p16", since: 2, cat: "stay", name: "남해의 사계", lat: 34.8123, lng: 128.0442, approx: true, addr: "경남 남해군 삼동면 동천리 814-1", hours: "12/31 낮 조회 가격", memo: "84,000원 · 여기어때 9.5 (20명) · 당일 취소 불가", book: "https://www.yeogi.com/domestic-accommodations/81574" },
    { id: "p20", since: 3, rate: 4.7, rateN: 12, cat: "meal", name: "때깔로무역", lat: 34.81, lng: 127.835, approx: true, addr: "경남 남해군 서면 남서대로1687번길 55", tel: "0507-1404-4486", hours: "11:00~16:00 (주문 마감 15:00), 화·수 휴무", memo: "타코 13,000, 부채살 스테이크 26,000부터. 문어 메뉴는 피하기" },
    { id: "p21", since: 3, rate: 4.2, rateN: 4, cat: "meal", name: "돈나라", lat: 34.77, lng: 127.873, approx: true, addr: "경남 남해군 남면 남면로 1976", tel: "010-4129-0456", hours: "11:00~21:00 (14:00~16:30 쉼), 수요일 휴무로 알려짐", memo: "돼지생갈비 15,000, 생삼겹살 14,000" },
    { id: "p22", since: 3, rate: 5.0, rateN: 3, cat: "meal", name: "가천숯불갈비", lat: 34.838, lng: 127.8945, approx: true, addr: "경남 남해군 남해읍 화전로 65-3", tel: "055-862-6465", hours: "전화 확인", memo: "돼지왕갈비 11,000, 생삼겹살 12,000" },
    { id: "p24", since: 3, rate: 5.0, rateN: 2, cat: "meal", name: "88회관", lat: 34.8365, lng: 127.8905, approx: true, addr: "경남 남해군 남해읍 망운로9번길 28", tel: "055-863-3588", hours: "17:00~22:00 (주문 마감 21:00)", memo: "냉동삼겹살 9,800, 차돌박이 9,800" },
    { id: "p25", since: 3, rate: 5.0, rateN: 1, cat: "beer", name: "투다리 남해점", lat: 34.8392, lng: 127.8925, approx: true, addr: "경남 남해군 남해읍 화전로78번길 7", tel: "055-864-2231", hours: "18:00~02:00로 알려짐, 전화 확인", memo: "닭산적 꼬치 5개 10,000, 염통 꼬치 5개 10,000" },
    { id: "p26", since: 3, rate: 4.2, rateN: 4, cat: "beer", name: "스모프치킨", lat: 34.712, lng: 128.046, approx: true, addr: "경남 남해군 미조면 미조로 228-1", tel: "055-867-1600", hours: "12:00~22:00 (주문 마감 21:40)", memo: "후라이드, 간장치킨. 유튜브 지나깨나 소개", yt: "https://www.youtube.com/watch?v=kXeaPB_RUTM" },
    { id: "p27", since: 3, rate: 5.0, rateN: 1, cat: "beer", name: "비스트로 게미", lat: 34.719, lng: 128.036, approx: true, addr: "경남 남해군 미조면 쏠비치길 21", tel: "0507-1395-2090", hours: "12:00~23:00 (주문 마감 22:30)", memo: "쏠비치 안 바다 전망 술집. 소시지 30,000, 유자 모히토 18,000" },
    { id: "p28", since: 3, rate: 4.1, rateN: 7, cat: "beer", name: "비스트로 36", lat: 34.7994, lng: 128.0395, approx: true, addr: "경남 남해군 삼동면 독일로 71-1", tel: "055-853-8991", hours: "11:00~18:00, 주 1일 휴무", memo: "커리부어스트 7,000, 소시지에 맥주" },
    { id: "p30", since: 3, rate: 4.5, rateN: 5, cat: "cafe", name: "그루370", lat: 34.785, lng: 127.848, approx: true, addr: "경남 남해군 남면 남서대로1249번길 43", tel: "0507-1304-5919", hours: "10:30~17:30, 화·수 휴무", memo: "바다 앞 피자와 맥주. 시금치 불고기 피자 25,000" },
    { id: "p31", since: 3, rate: 4.4, rateN: 18, cat: "cafe", name: "카페 톨", lat: 34.7275, lng: 127.893, approx: true, addr: "경남 남해군 남면 남면로679번길 17-27", tel: "0507-1497-8520", hours: "금~일 10:30~17:30, 화·수·목 휴무", memo: "다랭이마을 전망. 쌀빵과 유자 스무디 9,000" },
    { id: "p32", since: 3, rate: 4.3, rateN: 16, cat: "cafe", name: "남해촌집 화소반", lat: 34.724, lng: 127.988, approx: true, addr: "경남 남해군 상주면 상주로74번길 6", tel: "010-5088-8888", hours: "10:00~18:00로 알려짐", memo: "바닷가 옛집 카페. 팥빙수 9,000, 단팥죽 8,000", yt: "https://www.youtube.com/watch?v=oYvyvmMB3Os" },
    { id: "p33", since: 3, rate: 4.7, rateN: 6, cat: "cafe", name: "남해라운지32", lat: 34.762, lng: 127.907, approx: true, addr: "경남 남해군 남면 남서대로 539", tel: "0507-1475-0699", hours: "09:00~19:50 (주문 마감 19:20)", memo: "대형 바다 전망 카페. 딸기 크로플 15,900" },
    { id: "p34", since: 3, rate: 4.3, rateN: 13, cat: "cafe", name: "앵강마켓", lat: 34.77, lng: 127.895, approx: true, addr: "경남 남해군 남면 남서대로 772", tel: "055-863-0772", hours: "11:00~17:30", memo: "양갱 3,000부터, 브루잉 커피 6,500. 선물용", yt: "https://www.youtube.com/watch?v=oYvyvmMB3Os" },
    { id: "p35", since: 3, rate: 4.2, rateN: 15, cat: "cafe", name: "돌창고 프로젝트", lat: 34.818, lng: 127.85, approx: true, addr: "경남 남해군 서면 스포츠로 487", tel: "0507-1333-1965", hours: "12:00~17:00, 화·수 휴무", memo: "옛 창고 카페. 미숫가루 5,500, 쑥떡 4,000", yt: "https://www.youtube.com/watch?v=kXeaPB_RUTM" },
    { id: "p37", since: 3, cat: "spot", name: "다랭이마을", lat: 34.7275, lng: 127.8935, approx: true, addr: "경남 남해군 남면 남면로679번길 21", hours: "상시", memo: "바다로 이어지는 계단식 논. 계단이 많아 편한 신발", yt: "https://www.youtube.com/watch?v=2uzzGe1_uBc" },
    { id: "p38", since: 3, cat: "spot", name: "보리암", lat: 34.7517, lng: 127.983, approx: true, addr: "경남 남해군 상주면 보리암로 665", hours: "방문 전 확인", memo: "금산 위 절에서 보는 바다. 입장료 1,000", yt: "https://www.youtube.com/watch?v=2uzzGe1_uBc" },
    { id: "p39", since: 5, rate: 5.0, rateN: 2, cat: "meal", name: "피자피네", lat: 34.855, lng: 127.888, approx: true, addr: "경남 남해군 남해읍 남해대로 2951-129", tel: "0507-1430-4788", hours: "11:00~17:00 (주문 마감 16:00), 화·수 휴무로 알려짐", memo: "산속 화덕피자. 한우불고기 피자 35,000, 두부리코타 피자 28,000. 음식이 천천히 나옴", yt: "https://www.youtube.com/watch?v=JO9eofpkq-o&t=120s" },
    { id: "p40", since: 5, rate: 4.7, rateN: 10, cat: "meal", name: "헐스밴드", lat: 34.8045, lng: 127.836, approx: true, addr: "경남 남해군 서면 남서대로1517번길 44", tel: "0507-1310-9332", hours: "11:00~17:30 (주문 마감 16:40), 수·목 휴무로 알려짐", memo: "장항 바다 앞 화덕피자. 페페로니 19,000. 자리가 적어 포장도 좋음", yt: "https://www.youtube.com/watch?v=oYvyvmMB3Os&t=817s" },
    { id: "p41", since: 5, rate: 4.7, rateN: 5, cat: "meal", name: "다길김밥", lat: 34.829, lng: 127.9995, approx: true, addr: "경남 남해군 삼동면 동부대로1876번다길 1", tel: "0507-1415-8489", hours: "금·월 10:00~15:00, 토·일 10:00~16:00, 화·수 휴무", memo: "포장 전문. 잠봉블랑김밥 8,500이 무난. 묵은지참치 7,000은 참치가 들어감", yt: "https://www.youtube.com/watch?v=kXeaPB_RUTM&t=278s" },
    { id: "p42", since: 5, rate: 5.0, rateN: 3, cat: "cafe", name: "누밸당스", lat: 34.8386, lng: 127.8937, approx: true, addr: "경남 남해군 남해읍 화전로38번길 36", tel: "0507-1389-5645", hours: "09:00~22:00 (주문 마감 21:30)", memo: "꼬지사께와 같은 골목 빵집. 유자 스콘 5,500, 소금빵 3,000", yt: "https://www.youtube.com/watch?v=JO9eofpkq-o&t=1301s" },
    { id: "p43", since: 5, cat: "spot", name: "파라다랑스", lat: 34.735, lng: 127.955, approx: true, addr: "경남 남해군 상주면 양아로540번길 37-16", tel: "0507-1306-5863", hours: "09:00~18:00 (주문 마감 17:30)", memo: "다랑이논과 바다가 보이는 정원과 카페. 입장 무료, 유채꽃은 봄", yt: "https://www.youtube.com/watch?v=JO9eofpkq-o&t=941s" },
    { id: "p44", since: 5, cat: "spot", name: "대국산성", query: "남해 대국산성", lat: 34.9, lng: 127.9, approx: true, addr: "", hours: "상시", memo: "산 정상(376m) 돌성에서 보는 바다. 입장 무료. 겨울 산길이라 편한 신발", yt: "https://www.youtube.com/watch?v=JO9eofpkq-o&t=412s" },
    { id: "p45", since: 5, cat: "spot", name: "상상양떼목장 편백숲", lat: 34.915, lng: 127.93, approx: true, addr: "경남 남해군 설천면 설천로775번길 364", tel: "055-862-5300", hours: "겨울 09:00~17:00 (입장 마감 16:00)", memo: "양 먹이 주기와 편백숲 산책. 성인 9,000", yt: "https://www.youtube.com/watch?v=JO9eofpkq-o&t=585s" },
    { id: "p46", since: 5, cat: "spot", name: "앵강다숲", lat: 34.779, lng: 127.935, approx: true, addr: "경남 남해군 이동면 성남로 99", tel: "055-863-8778", hours: "상시", memo: "바닷가 숲 산책로", yt: "https://www.youtube.com/watch?v=JO9eofpkq-o&t=981s" },
    { id: "p47", since: 5, cat: "spot", name: "초록스토어", lat: 34.83, lng: 127.999, approx: true, addr: "경남 남해군 삼동면 동부대로1876번길 38", hours: "네이버에서 확인", memo: "지족마을 소품 가게. 걸어서 2분 거리에 소품 가게 '기록의밭'", yt: "https://www.youtube.com/watch?v=kXeaPB_RUTM&t=537s" },
    { id: "p48", since: 5, cat: "spot", name: "남해웰컴센터", lat: 34.943, lng: 127.873, approx: true, addr: "경남 남해군 설천면 남해대로 4214", tel: "055-864-0661", hours: "09:00~18:00", memo: "남해대교 앞 전망과 기념품. 관광지 할인용 '남해로온 주민증' 확인", yt: "https://www.youtube.com/watch?v=kXeaPB_RUTM&t=971s" }
  ],
  plan: [
    { id: "i1", day: 1, slot: "밤", place: "p3", memo: "포장해서 숙소에서. 되는지 전화 먼저" },
    { id: "i2", day: 2, slot: "아침", place: "p1", memo: "07:10 도착. 영하 4도, 핫팩 챙기기" },
    { id: "i3", day: 2, slot: "오전", place: "", memo: "숙소에서 쉬기" },
    { id: "i4", day: 2, slot: "점심", place: "p28", memo: "주 1일 휴무라 전화 먼저. 운전하는 사람은 무알코올" },
    { id: "i5", day: 2, slot: "오후", place: "p11", memo: "" }
  ]
}];
