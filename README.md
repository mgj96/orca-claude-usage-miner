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

캐릭터 스킨 4종(비둘기 후드 · 빨간 두건 · 광부 헬멧 · 고양이 후드)은 모두 이 플러그인용으로 새로 그린 도트입니다.

| 패널 | 캐릭터 · 버섯 닳기 |
|---|---|
| ![패널](store/screenshot-1.png) | ![스킨](store/screenshot-2.png) |

## 설치

필요: Orca 1.4.248 이상, 설정 › Plugins 켜기, 설정 › AI 공급자 계정에 Claude 계정 등록(시스템 기본값 + 최대 3개).

```sh
orca plugin install https://github.com/mgj96/orca-claude-usage-miner --json
# approval_required 가 나오면 권한 목록을 확인하고
orca plugin install https://github.com/mgj96/orca-claude-usage-miner --json --approve <출력된 지문>
```

업데이트: `orca plugin update <플러그인 키> --json`

권한: `trusted-worker`(이 PC 에서 Node 워커 실행), `settings:own`(이 플러그인 설정 읽기·쓰기).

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
