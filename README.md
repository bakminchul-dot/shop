# 바람상점

## 소개

바람상점은 상품 목록을 보고, 상품을 검색하고, 장바구니에 담아 보는 교육용 쇼핑몰입니다. 실제 결제는 하지 않으며 개인정보도 저장하지 않습니다.

## 파일 역할

| 파일 | 역할 |
|---|---|
| `README.md` | 프로젝트 소개와 실행 방법을 안내합니다. |
| `.env.example` | 환경 변수 이름의 예시를 담고 있습니다. 실제 값은 비어 있습니다. |
| `.github/copilot-instructions.md` | Copilot이 작업할 때 따를 프로젝트 규칙을 적습니다. |
| `.github/workflows/ci.yml` | GitHub Actions에서 테스트하고, `main`에 올리면 GitHub Pages에 배포합니다. |
| `.gitignore` | `node_modules/`와 `.env`가 Git에 올라가지 않게 합니다. |
| `app.js` | 상품 표시, 검색, 장바구니 화면을 동작시킵니다. |
| `app.test.js` | 상품 화면, 검색, 데이터 오류 처리 등을 시험합니다. |
| `cart.js` | 장바구니, 수량 검사, 배송비와 합계 계산을 처리합니다. |
| `docs/비밀값_점검표.md` | 저장소의 비밀값 점검 내용을 기록합니다. |
| `docs/장애보고서_v2.md` | v2 수량 입력 장애와 조치 내용을 기록합니다. |
| `images/desk_scene.png` | 노트 상품에 사용하는 이미지입니다. |
| `images/mug_photo.png` | 머그컵 상품에 사용하는 이미지입니다. |
| `images/pouch_photo.png` | 파우치 상품에 사용하는 이미지입니다. |
| `index.html` | 쇼핑몰 페이지의 HTML 구조입니다. |
| `package.json` | 실행 및 테스트 명령을 정합니다. |
| `products.json` | 상품 목록과 상품 정보를 담습니다. |
| `search.js` | 상품 검색 기능을 처리합니다. |
| `storage.js` | 브라우저 저장소에서 장바구니를 읽고 저장합니다. |
| `style.css` | 쇼핑몰 화면의 모양을 정합니다. |
| `tests/cart.test.mjs` | 장바구니와 가격 계산 기능을 시험합니다. |
| `tests/search.test.mjs` | 상품 검색 기능을 시험합니다. |
| `tests/storage.test.mjs` | 장바구니 저장과 복원 기능을 시험합니다. |

## 준비

- Windows
- VS Code
- Node.js 22 이상
- Git

## 실행

VS Code Copilot에게 다음과 같이 요청합니다.

> 이 쇼핑몰을 내 컴퓨터에서 볼 수 있게 띄워 줘

또는 VS Code 터미널에서 다음 명령을 실행하고, 터미널에 표시된 로컬 서버 주소를 엽니다.

```powershell
npm start
```

`index.html`을 더블클릭해서 열지 마세요.

## 테스트

터미널에서 다음 명령을 실행합니다.

```powershell
npm test
```

PowerShell에서 실행이 막히면 다음 명령을 사용합니다.

```powershell
npm.cmd test
```

현재 테스트는 26개입니다.

## 배포

요청된 배포 대상은 Azure Static Web Apps입니다. 하지만 현재 저장소의 `.github/workflows`에는 Azure 배포 파일이 없습니다. 확인된 `ci.yml`은 GitHub Pages에 배포하므로, Azure 설정값은 확인이 필요합니다.

| Azure 설정 | 값 |
|---|---|
| 앱 위치 (`app_location`) | 확인 필요 |
| 출력 위치 (`output_location`) | 확인 필요 |
| 앱 빌드 생략 (`skip_app_build`) | 확인 필요 |

배포 주소: 【여기에 내 배포 주소】

## 장애 사례

[장애 보고서 v2](docs/장애보고서_v2.md)

## 한계

실제 결제, 회원 기능, 주문 접수는 없습니다. 화면에 보이는 합계는 보여 주기용입니다. 실제 서비스에서는 서버에서 가격과 합계를 다시 계산해야 합니다.
