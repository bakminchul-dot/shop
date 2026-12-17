# 바람상점 · BARAM STATIONERY

책상 위에 부는 작은 바람, 기분 좋은 공부. 바람상점은 HTML, CSS, JavaScript로 만든 교육용 문구 쇼핑몰입니다. 빌드 도구나 백엔드는 사용하지 않습니다.

## 둘러보기

- `index.html`: 홈, 베스트 상품, 기획전, 나만의 문구 세트
- `shop.html`: 검색, 카테고리·가격 필터, 정렬
- `product.html?id=ST001`: 상품 상세, 색상·수량 선택
- `cart.html`: 수량 변경, 선택 삭제, 전체 삭제, 배송비 계산
- `checkout.html`: 주문서 입력과 교육용 주문 완료 화면
- `admin.html`: 이 브라우저에만 저장되는 상품 등록·수정 도구

기본 상품 24개는 `products.js`에서 관리하고, 각 상품은 `images/` 폴더의 해당 상품 사진 파일을 사용합니다. 홈 카테고리와 기획전에도 로컬 사진을 사용하며, 예전 브라우저 저장 데이터의 이모지·placeholder 이미지는 새 사진 경로로 자동 갱신됩니다. 결제, 회원 가입, 실제 주문과 배송은 제공하지 않습니다.

현재 기본 상품은 상품당 대표 사진 1장입니다. 상세 페이지는 서로 다른 사진 경로가 2개 이상 등록된 경우에만 썸네일을 표시해 중복 사진을 보여 주지 않습니다. 실제 다른 각도 사진은 상품별 추가 이미지 파일이 필요합니다.

## 준비

- Windows
- VS Code
- Node.js 22 이상
- Git

## 실행

저장소를 열고 VS Code 터미널(PowerShell)에서 실행합니다.

```powershell
npm.cmd start
```

브라우저에서 `http://localhost:8080`을 엽니다. `index.html`을 더블클릭하지 마세요. 개발용 서버가 정적 파일을 제공해야 ES 모듈이 정상적으로 동작합니다.

## 테스트

```powershell
npm.cmd test
```

테스트는 상품 데이터, 검색, 장바구니 계산과 저장, 관리자 상품 저장을 확인합니다.

## 저장 데이터와 관리자

- 장바구니는 브라우저의 `localStorage`에 `baram_cart` 키로 저장됩니다.
- 관리자가 수정한 상품은 같은 브라우저의 `baram_products` 키에 저장됩니다.
- 관리자 화면은 로그인이나 접근 제한이 없습니다. 교육용으로만 사용하고 개인정보를 입력하지 마세요.
- 주문서 입력 정보는 저장하거나 전송하지 않습니다.

## 배포

`.github/workflows/ci.yml`은 테스트를 실행하고, `main` 브랜치에 푸시되면 GitHub Pages에 정적 파일을 배포합니다. 프레임워크 빌드 단계는 없습니다.

## 파일 역할

| 파일 | 역할 |
|---|---|
| `README.md` | 실행, 테스트, 기능 안내 |
| `.env.example` | 비어 있는 환경 변수 이름 예시 |
| `.github/copilot-instructions.md` | Copilot 작업 규칙 |
| `.github/workflows/ci.yml` | 테스트와 GitHub Pages 배포 |
| `.gitignore` | `.env`와 `node_modules/` 제외 |
| `index.html` | 홈 화면 |
| `shop.html` | 전체 상품과 필터 화면 |
| `product.html` | 상품 상세 화면 |
| `cart.html` | 장바구니 화면 |
| `checkout.html` | 주문서와 완료 화면 |
| `admin.html` | 로컬 상품 관리자 |
| `style.css` | 공통 디자인과 반응형 스타일 |
| `app.js` | 페이지별 화면과 사용자 동작 |
| `products.js` | 기본 상품 24개와 카테고리 |
| `product-storage.js` | 관리자 상품의 브라우저 저장 |
| `cart.js` | 수량 검증, 장바구니, 배송비·합계 계산 |
| `storage.js` | 장바구니 저장과 복원 |
| `search.js` | 상품명과 태그 검색 |
| `products.json` | 이전 상품 데이터 예시; 현재 화면은 `products.js` 사용 |
| `app.test.js` | 상품 데이터와 정렬·할인율 테스트 |
| `tests/cart.test.mjs` | 장바구니와 합계 테스트 |
| `tests/product-storage.test.mjs` | 관리자 상품 저장 테스트 |
| `tests/search.test.mjs` | 검색 테스트 |
| `tests/storage.test.mjs` | 장바구니 저장 테스트 |
| `images/` | 상품·기획전 사진 파일 모음 |
| `images/placeholder.png` | 관리자에서 이미지 경로를 비워 둔 상품의 대체 이미지 |
| `images/desk_scene.png` | 기존 데스크 이미지 |
| `images/mug_photo.png` | 기존 머그컵 이미지 |
| `images/pouch_photo.png` | 기존 파우치 이미지 |
| `docs/비밀값_점검표.md` | 비밀값 점검 기록 |
| `docs/장애보고서_v2.md` | v2 수량 입력 장애 기록 |
