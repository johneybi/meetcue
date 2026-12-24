# MeetCue

**Decide when to meet, even before everyone has responded.**

필수 참석자와 최소 인원 조건을 계산해 지금 회의를 확정할 수 있는지, 누구의 추가 응답이 필요한지, 어떤 다른 시간을 선택할 수 있는지 알려주는 일정 조율 도구입니다.

[웹 데모](https://johneybi.github.io/meetcue/toss/) · [제품 상태 모델 / Storybook](https://johneybi.github.io/meetcue/storybook/?path=/docs/00-system-state-model--docs) · [Case Study](CASE-STUDY.md)

![MeetCue 주최자 결과 화면. 3명 가능 후보에는 한 명의 추가 응답이 필요하며, 바로 확정 가능한 5명 후보가 함께 표시됩니다](docs/images/decision.png)

*공개 데모 가이드 2단계 — 필수 3명과 최소 4명 조건을 적용한 결과입니다. 기다릴 후보와 바로 확정할 수 있는 시간을 같은 화면에서 비교합니다.*

> 직접 작성한 UX·제품 상태 모델·인터랙션과 React·TypeScript 구현을 연결한 개인 프로젝트입니다. 현재 데모는 백엔드 없는 프로토타입으로 합성 회의 데이터를 사용합니다.

## 응답을 모은 다음이 더 어려웠습니다

기존 일정 조율 도구는 가장 많은 사람이 선택한 시간을 찾는 데 집중합니다. 하지만 실제로 회의를 만드는 사람은 단순한 득표수만으로 시간을 정하기 어렵습니다.

- 꼭 참석해야 하는 사람들의 응답이 모였는지
- 지금 확정할 수 있는 시간이 있는지
- 더 기다려야 한다면 누구의 응답이 필요한지
- 모두가 가능한 시간이 없다면 어떤 선택지가 남는지

MeetCue는 응답을 수집하는 화면보다 **확정할 수 있는 상태를 설명하고 다음 행동을 제안하는 과정**에 집중했습니다.

## 설계와 구현

### 필수 참석자와 선택 참석자 구분

꼭 참석해야 하는 사람과 선택적으로 참석할 수 있는 사람을 구분했습니다. 단순히 가장 많은 사람이 선택한 시간이 아니라, 실제 회의가 성립하는 조건을 기준으로 후보 시간을 판단합니다.

### 후보 시간별 확정 상태와 판단 근거

후보 시간을 `확정 가능`, `응답 대기`, `복구 가능`, `확정 불가` 상태로 나눴습니다. 결과와 함께 상태를 만든 참석 조건과 다음 행동을 표시합니다.

![선택한 복구 후보에서는 일정 조정 의향과 명시적 변경 동의를 구분해 표시합니다](docs/images/recovery.png)

*복구 가능 후보 — 일정 조정 의향은 실제 변경 동의와 구분되며, 충족하지 못한 참석 조건을 화면에서 설명합니다.*

### 응답 대기 중에도 다음 행동 안내

누구의 응답이 더 필요한지와 현재 선택할 수 있는 시간을 보여주어, 응답이 덜 모인 상태에서도 조율을 이어갈 수 있습니다.

## 데모 체험

1. 주최자가 회의 정보와 참석 기준을 정합니다.
2. 참석자가 가능한 시간을 응답합니다.
3. 응답에 따라 후보 시간의 상태와 판단 근거가 달라집니다.
4. 주최자가 가능한 선택지를 확인하고 회의 시간을 확정합니다.

별도 로그인 없이 웹에서 직접 체험할 수 있습니다. 앱 하단 **데모 가이드 → 2. 기다릴지 결정하기**에서 위 장면을 열 수 있습니다.

## 제가 맡은 범위

개인 프로젝트로 아래 과정을 직접 수행했습니다.

- 문제 정의와 제품 구조 설계
- 사용자, 상태, 의사결정 모델 정의
- 정보 구조와 사용자 흐름 설계
- UX writing과 인터랙션 디자인
- 디자인 시스템과 반응형 UI 설계
- React·TypeScript 기반 프로토타입 구현
- 도메인 로직 테스트와 GitHub Pages 배포

## 구현 환경

- React 19 + TypeScript 6 + Vite 8
- Tailwind CSS 4 + `class-variance-authority` + `tailwind-merge`
- `react-aria-components` + `@internationalized/date`
- `lucide-react` + `sonner`
- Node.js test runner 기반 도메인 테스트 (64개 검증)
- Storybook 10 기반 컴포넌트·상태 문서와 접근성 점검 패널
- ESLint 10 + Prettier 3

## 로컬에서 실행하기

```bash
npm install
npm run dev
npm run storybook
```

검증 명령은 다음과 같습니다.

```bash
npm run check
npm run test:domain
npm run lint
npm run build
npm run build-storybook
```

`tests/`에는 가용시간 파생, 판단 상태, 라우트, 계정 시나리오, 프로토타입 상태를 검증하는 도메인 테스트가 있습니다. GitHub Actions는 Pull Request와 `main` 배포 전에 타입 검사, 테스트, lint, production build를 실행합니다.

<details>
<summary>제품·설계 문서 보기</summary>

### 문서를 보는 순서

[`docs/README.md`](docs/README.md)에서 문서의 관계와 변경 이력을 확인할 수 있습니다. 현재 구현을 이해하려면 아래 문서를 순서대로 살펴보세요.

1. [`docs/product/sprint-decision-coherence-v2.2.1.md`](docs/product/sprint-decision-coherence-v2.2.1.md) — 현재 목표와 완료 조건
2. [`docs/product/prd-v2.2.1.md`](docs/product/prd-v2.2.1.md) — 제품 범위와 사용자 계약, 인수 조건
3. [`docs/product/decision-model-v2.2.md`](docs/product/decision-model-v2.2.md) — 후보 시간의 상태와 설명 규칙
4. [`docs/design/architecture.md`](docs/design/architecture.md) — 정보 구조, 상태, 화면 구조, 반응형 동작
5. [`docs/design/visual-system.md`](docs/design/visual-system.md) — 시각 언어와 컴포넌트 원칙

그 외 IA, 생성 흐름, 레이아웃 전략, 리서치, QA 문서는 현재 구현에 이르기까지의 판단 기록입니다.

### 핵심 도메인 모델

- 참석자 역할: `required` / `optional`
- 주최자: 항상 참석하며, 탐색 범위를 확인하거나 수정하고 최종 결정을 내립니다.
- 시간 모델: 회의 가능 범위 + 확보 시간 + 가능한 시간대 → 후보 시간 → 응답 마감
- 응답 값: 30분 단위의 `available` / `adjustable` / `unavailable`
- 후보 상태: `ready` / `pending` / `recovery` / `impossible`
- 제출 경계: 저장하지 않은 임시 응답은 주최자의 판단에 반영하지 않습니다.
- 응답 대기: 필수 참석자와 대체 가능한 선택 참석자 그룹을 구분합니다.

### 세부 의사결정 기록

- [`조율 가능 시간대 모델 v2.3`](docs/product/availability-window-model-decision-v2.3.md)
- [`주최자 시간 모델 v2.0`](docs/product/host-time-model-decision-v2.0.md)
- [`주최자 탐색 범위 입력 v2.4`](docs/product/host-search-scope-input-decision-v2.4.md)
- [`참석자 가용시간 입력 v2.6`](docs/product/participant-availability-input-decision-v2.6.md)
- [`일정 확보 시간 v2.1`](docs/product/meeting-time-reservation-decision-v2.1.md)
- [`30분 시간 단위 v2.2`](docs/product/time-quantum-decision-v2.2.md)

</details>
