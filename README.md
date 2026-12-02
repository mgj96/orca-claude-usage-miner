# Claude Usage Miner — Orca 플러그인

![Claude Usage Miner](store/cover.png)

Claude 계정별 **5시간·주간 사용량**을 보고, 클릭 한 번으로 **계정을 전환**하는 [Orca](https://github.com/stablyai/orca) 플러그인.
쓴 만큼 도트 광부가 버섯을 캐고, 버섯은 점점 닳습니다.

An Orca plugin that shows per-account Claude usage (5-hour and weekly), switches accounts in one click, and lets a pixel miner dig a mushroom as you spend.

## 기능

| 자리 | 하는 일 |
|---|---|
| 사이드바 «Claude 계정» 패널 | 계정마다 5시간·주간 사용률, 초기화 시각, 시간당 소모 속도, 한도 도달 예상 시각, «이 계정으로» 전환 버튼, 캐릭터 선택 |
| 광부 단계 | 소모 속도에 따라 쉬는 중 · 천천히 · 부지런히 · 전력 · 지침(사용률 90% 이상) |
| 버섯 닳기 | 5시간 값이 있으면 5시간, 없으면 주간 사용률로 20% 단위 5단계 |
| 반응 | 랜덤 CRITICAL, 사용량 급증 SURGE, 5시간 초기화 «충전 완료» |
| 상태바 | 계정마다 한 칸, 누르면 전환. 80% 노랑 · 95% 빨강 |
| 단축키 | `Ctrl+Alt+A` (macOS `Cmd+Alt+A`) 다음 계정 |
| 사이드바 «에이전트 작업·확인» 패널 | 모든 워크스페이스에서 **작업 중**인 에이전트와, 끝났는데 아직 안 본 **확인 필요** 에이전트만 모아 보기 |

캐릭터 스킨 4종(비둘기 후드 · 빨간 두건 · 광부 헬멧 · 고양이 후드)은 모두 이 플러그인용으로 새로 그린 도트입니다.

| 패널 | 캐릭터 · 버섯 닳기 |
|---|---|
| ![패널](store/screenshot-1.png) | ![스킨](store/screenshot-2.png) |

![에이전트 작업·확인](store/screenshot-3.png)


### 에이전트 작업·확인 패널

- **작업 중:** 지금 돌고 있는 에이전트만. 카드마다 대화 제목, `Q` 마지막으로 받은 요청, `A` 마지막 답(각각 한 줄 요약), 지금 쓰는 도구, 세션 토큰·메시지 수, 워크스페이스·브랜치.
- **확인 필요:** 끝났는데 아직 안 본 에이전트, 그리고 내 답을 기다리는 에이전트(맨 위).
  - «확인»을 누르면 그 워크스페이스로 가면서 목록에서 빠지고, ✓ 는 가지 않고 확인만 표시합니다.
  - 직접 그 워크스페이스를 열어도 빠집니다. 끝난 지 12시간이 넘으면 저절로 정리됩니다.
  - 같은 대화가 다시 끝나면 새로 올라옵니다. 확인 기록은 `~/.claude-usage-miner/seen.json`.
- 상태가 바뀌는 순간 갱신하고 20초마다 보완합니다. 요청·답 요약은 `orca worktree ps`, 토큰 수는 Orca 세션 기록에서 가져옵니다(대화 내용 전체는 읽지 않음).

## 설치

필요: Orca 1.4.259 이상, 설정 › Plugins 켜기, 설정 › AI 공급자 계정에 Claude 계정 등록(시스템 기본값 + 최대 3개).

```sh
orca plugin install https://github.com/mgj96/orca-claude-usage-miner --json
# approval_required 가 나오면 권한 목록을 확인하고
orca plugin install https://github.com/mgj96/orca-claude-usage-miner --json --approve <출력된 지문>
```

업데이트: `orca plugin update <플러그인 키> --json`

권한:
- `trusted-worker`: 이 PC 에서 Node 워커 실행
- `settings:own`: 이 플러그인 설정 읽기·쓰기
- `agent:read`, `workspace:read`: 에이전트 상태·워크스페이스 목록 읽기
- `workspace:write`: «이동/확인» 버튼으로 워크스페이스 열기(이름 바꾸기·명령 실행에는 쓰지 않음)
- `history:read`: 세션 제목·토큰·메시지 수 읽기(대화 내용은 못 읽음)

## 동작과 데이터

- 계정 목록·전환: `orca account list / select` (Orca 상태바 계정 전환과 같은 동작)
- 사용량: `https://api.anthropic.com/api/oauth/usage` 를 계정마다 3분에 한 번. 토큰은 각 계정의 Claude Code 로그인 파일에서 읽어 요청 헤더에만 씁니다(화면·로그·파일에 남기지 않음). 429 를 받으면 5→10→20→30분 물러섭니다.
- 속도 기록: `~/.claude-usage-miner/usage-history.json`
- Claude 모델을 부르지 않으므로 **토큰 비용은 없습니다.**

로그인 파일 경로가 Windows 기준(`%USERPROFILE%\.claude\.credentials.json`, `%APPDATA%\orca\claude-profiles\<id>\home\.credentials.json`)입니다. macOS·Linux 는 시험하지 않았습니다.

## 설정

Orca 설정 › Plugins › Claude Usage Miner, 또는 패널 위 선택 창.

| 설정 | 기본값 | 뜻 |
|---|---|---|
| 광부 캐릭터 | 비둘기 후드 | `pigeon` · `bandana` · `helmet` · `cathood` |
| 크리티컬 확률(%) | 10 | 0 이면 끔, 최대 50 |

## 캐릭터 고치기

그림은 `tools/make_miner.py` 안의 글자 지도(글자 하나 = 도트 한 칸, 글자마다 색)로 만듭니다.

| 바꿀 것 | 고칠 곳 |
|---|---|
| 스킨(모자·몸통·소매·색) | `SKINS` |
| 표정 | `EYES`, `MOUTH` |
| 버섯·닳는 자리 | `MUSH`, `MUSH_PAL`, `BITES` |
| 동작·속도 | `css_work`, `CSS_IDLE`, 아래 `write(...)` 의 초 |

```sh
python tools/make_miner.py   # assets/miner-<스킨>-<단계>-w<0~4>.svg 를 다시 만듦(표준 라이브러리만 사용)
orca plugin install . --json
```

새 스킨을 넣으면 `panel/accounts.html` 의 `<select id="skin">` 과 `orca-plugin.json` 의 `character` 설정 `enum`·`enumLabels` 에도 추가합니다. 기존 작품의 캐릭터를 따라 그린 스킨은 넣지 말아 주세요.

반응 시험: `~/.claude-usage-miner/fx-test.json` 에 `{"kind":"reset","label":"시험"}` 를 쓰면 1초 안에 패널에 나옵니다.

## 라이선스

MIT
