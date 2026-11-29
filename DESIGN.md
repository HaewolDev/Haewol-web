---
name: 해월 — 빛이 머무는 바다
description: 보랏빛 심해와 해파리의 은은한 발광을 담은 한국어 게임개발팀 웹사이트
colors:
  background: "#10101d"
  surface: "#191827"
  surface-raised: "#222034"
  text: "#f3effa"
  muted: "#aaa5bc"
  primary: "#c7b5f6"
  primary-hover: "#ddcffb"
  mint: "#9bd8cf"
  border: "#343044"
  danger: "#ffb0bd"
typography:
  display:
    fontFamily: "Tuktakpotato, Noto Sans KR Variable, sans-serif"
    fontSize: "clamp(3rem, 5.85vw, 4.625rem)"
    fontWeight: 600
    lineHeight: 1.38
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Tuktakpotato, Noto Sans KR Variable, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.8
rounded:
  control: "7px"
  card: "14px"
spacing:
  page: "clamp(24px, 5.55vw, 80px)"
  section: "105px"
  group: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.background}"
    rounded: "{rounded.control}"
    padding: "13px 23px"
    height: "50px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
---

# Design System: 해월

## Overview

**Creative North Star: "빛이 머무는 바다"**

첨부된 해파리 그림의 라일락, 남색, 민트가 시각적 기준입니다. 어두운 배경은 이미지의 빛을 살리고, 밝은 한국어 제목과 넓은 여백은 팀의 이야기를 읽기 쉽게 만듭니다. 공개 페이지는 그림과 콘텐츠에 집중하고, 관리자 화면은 같은 색을 사용하되 촘촘한 편집 구조를 제공합니다.

핵심 특징은 한국어 중심 타이포그래피, 절제된 해파리 심벌, 큰 이미지, 얇은 구분선, 분명한 상태 표시입니다.

## Colors

라일락은 주요 행동과 브랜드 표식에, 민트는 포커스와 긍정 상태에 사용합니다. 본문은 따뜻한 백색, 보조 설명은 보라 기가 있는 밝은 회색입니다. 오류는 로즈, 준비 중 상태는 채도를 낮춘 라일락으로 구분합니다. 전체 색상 값은 위 토큰과 `src/styles.css`의 `:root`가 기준입니다.

## Typography

한국어와 영문 모두 사용자가 제공한 뚝딱감자체(Tuktakpotato)를 자체 호스팅합니다. 제목, 본문, 메뉴, 입력 필드와 마크다운 편집·코드 영역은 `--font-body`를 공유합니다. 원본 TTF는 단일 굵기(폰트 메타데이터 기준 500)이며, `font-synthesis: none`으로 원본 형태를 유지합니다. 글꼴에 없는 문자는 Noto Sans KR Variable로 표시합니다. 메인 제목은 화면 폭에 따라 크기가 조정되고 줄바꿈은 CMS 입력을 따릅니다. 제목은 단어를 우선 보존하고, 지나치게 긴 콘텐츠는 영역 안에서 줄바꿈합니다. 루트 글자 크기는 브라우저 기본값의 112.5%로, 기본 설정에서 본문은 18px이며 큰 소개 문구는 약 19px입니다. rem 기반 제목·메뉴·입력 필드와 작은 안내 문구를 함께 확대하고, 유동형 제목의 vw 값도 같은 12.5% 비율로 조정합니다. 브라우저의 기본 글자 크기와 확대 설정을 존중합니다. 작은 메타데이터와 표지 장식 문구는 정보의 우선순위를 낮춰 표시합니다.

## Layout

최대 너비 1440px, 유동적인 페이지 여백을 사용합니다. 데스크톱의 프로젝트 목록은 3열, 프로필은 4열입니다. 1100px 이하에서 프로필을 2열로, 640px 이하에서 프로젝트를 1열로 바꿉니다. 370px 이하의 프로필은 1열입니다. 관리자 메뉴는 800px 이하에서 가로 스크롤 메뉴로 바뀌며 전체 페이지는 가로로 넘치지 않습니다.

## Elevation & Depth

카드와 입력 폼은 그림자 대신 배경 명도와 테두리로 구분합니다. 원본 그림 가장자리는 배경으로 부드럽게 이어집니다. 해파리 그림과 그림 안의 작은 빛 여섯 개가 13초 주기로 느리게 움직입니다. 화면 밖이나 숨겨진 탭에서는 반복 움직임을 멈춥니다.

## Motion

첫 화면은 제목 → 소개 → 행동 순서로 등장합니다. 목록은 항목별 60ms 간격으로 등장하되 총 600ms 안에 끝냅니다. 본문에는 반복적인 등장 효과를 넣지 않습니다. 버튼 누름은 100ms, 일반 피드백은 200ms, 메뉴와 FAQ 펼침은 300ms입니다. 호버 시 링크의 클릭 영역은 유지하고 자식 아이콘·그림만 움직입니다.

모든 콘텐츠는 기본적으로 보이며, 등장 중 키보드 포커스가 들어오면 즉시 표시합니다. 기기의 움직임 줄이기 설정이나 사이트의 ‘움직임 멈추기’를 선택하면 애니메이션과 전환이 꺼지고 최종 상태가 바로 표시됩니다. 상세 매개변수와 근거는 `docs/motion.md`에 기록합니다.

## Shapes

큰 이미지와 편집 영역에는 14px 모서리, 버튼에는 7px 모서리를 사용합니다. 해파리 로고는 일관된 선 두께의 기하학적 SVG입니다. 원과 타원은 프로젝트 예시 표지의 궤도를 표현하며, 정보 입력 컴포넌트에는 장식 효과를 넣지 않습니다.

## Components

- 주요 버튼은 라일락 바탕과 짙은 글자, 보조 버튼은 테두리와 투명 배경입니다. 일반 버튼 높이는 최소 50px, 작은 버튼은 44px입니다.
- 입력 필드는 어두운 바탕, 전체 테두리, 16px 글자와 분명한 레이블을 사용합니다. 선택 항목과 설명을 함께 표시합니다.
- 키보드 포커스는 민트색 2px 외곽선, 5px 간격입니다. 텍스트 선택 색상과 캐럿도 브랜드 색상입니다.
- 프로젝트 필터는 `aria-pressed`로 선택 상태를 전달합니다. 예시 표시는 실제 상태 배지와 별개입니다.
- 삭제와 저장 전 이동은 네이티브 `dialog`로 포커스를 보호합니다. 저장 성공·실패는 상태 영역에 표시합니다.
- 이미지가 실패하면 해파리 심벌이 있는 대체 영역을 표시합니다. 결과가 없는 목록에는 다음 행동을 안내합니다.

## Do's and Don'ts

- Do: 예시 콘텐츠임을 명시하고 실제 데이터로 교체하기 쉽게 유지합니다.
- Do: 해월 팀원 지원과 해월 IGT 팀원 지원을 서로 다른 목적지로 유지하고, 모두 개인 지원임을 명확히 안내합니다.
- Do: 모바일에서도 버튼과 입력 필드를 충분히 크게 유지합니다.
- Don't: 후원이나 모집이 준비되지 않았는데 완료 가능한 작업처럼 표시하지 않습니다.
- Don't: 원본 이미지와 무관한 네온 효과, 첫 화면 아트워크 밖의 반복 애니메이션, 장식용 숫자를 추가하지 않습니다.
- Don't: 실제 관리자의 인증을 브라우저 편집 체험으로 대체하지 않습니다.

원본 이미지 및 글꼴 출처는 `docs/assets.md`에 기록되어 있습니다.
