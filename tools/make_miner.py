"""2등신 도트 캐릭터가 주황 버섯을 캐는 SVG 4장(쉬는 중·천천히·보통·전력)을 assets/ 에 만든다.
python tools/make_miner.py — 자체 캐릭터(검은 머리·두건·반팔티·반바지·동그란 큰 눈), 얼굴 없는 평범한 버섯."""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets"
PX = 3

PAL = {
    "K": "#2a1d1f",  # 외곽선
    "R": "#e2463c", "r": "#b3302a", "Z": "#ffb3a8",  # 두건
    "H": "#24232e", "h": "#45445a",  # 검은 머리
    "S": "#ffe3c8", "s": "#f3bf98", "P": "#ff9db0", "M": "#c0485a",  # 피부·볼·입
    "E": "#1d1b2e", "W": "#ffffff",  # 눈
    "T": "#ffffff", "t": "#dfe5ee",  # 반팔티
    "Q": "#6b7280", "q": "#4b5563",  # 반바지(회색)
    "B": "#7a4a28", "b": "#58331a",  # 신발
    "g": "#c3c9d4", "w": "#eef1f6", "D": "#a06a3c",  # 곡괭이
    "G": "#a9afc4", "F": "#8a90a8", "O": "#ffa53a", "N": "#8b78e0", "n": "#3fbf9f",  # 비둘기 후드
    "U": "#3f7ee8", "u": "#2d5fb8",  # 파란 후드티
}

BODY = [
    "......KKKKKKKKKK......",
    "....KKGGGGGGGGGGKK....",
    "...KGGWWGGGGGGWWGGK...",
    "..KGGGWKGGOOGGWKGGGK..",
    "..KGGGGGGOOOOGGGGGGK..",
    ".KGGGGGGGGOOGGGGGGGGK.",
    "KFKNnNnNnNnNnNnNnNnKFK",
    "KFKHHSSHHHSSSSHHHSHKFK",
    "KHHSSSSSSSSSSSSSSSHHK.",
    "KHSSSSSSSSSSSSSSSSSHK",
    "{eyes1}K",
    "{eyes2}SK",
    "{eyes3}K",
    "KHSPPPSSSSSSSSPPPSSHK.",
    "{mouth}",
    ".KHSSSSSSSSSSSSSSSHK..",
    "..KKKSSSSSSSSSSSKKK...",
    "....KKKKKKKKKKKKK.....",
    "....KUUUUUUUUUUUK.....",
    "...KUKUUWUUUWUUKUK....",
    "...KSKUUWUUUWUUKSK....",
    "....KKuuuuuuuuuKK.....",
    ".....KQQQKKQQQK.......",
    ".....KSSK..KSSK.......",
    "......KSK..KSK........",
    ".....KBBBK.KBBBK......",
]

EYES = {
    "open": (
        "KHSKKKKKKSSSKKKKKKSHK",
        "KHSKEEWEKSSSKEEWEKSHK",
        "KHSSKEEKSSSSSKEEKSSHK",
    ),
    "happy": (
        "KHSSSSSSSSSSSSSSSSSHK",
        "KHSSSKKKSSSSSSKKKSSHK",
        "KHSSKSSSKSSSSKSSSKSHK",
    ),
    "sleep": (
        "KHSSSSSSSSSSSSSSSSSHK",
        "KHSSSSSSSSSSSSSSSSSHK",
        "KHSSKKKKKSSSSKKKKKSHK",
    ),
    "tired": (
        "KHSSSSSSSSSSSSSSSSSHK",
        "KHSKKKKKKSSSKKKKKKSHK",
        "KHSSKEEKSSSSSKEEKSSHK",
    ),
    "focus": (
        "KHSKKSSSSSSSSSSSKKSHK",
        "KHSSKKKKSSSSSKKKKSSHK",
        "KHSSKEWEKSSSSKEWEKSHK",
    ),
}
MOUTH = {
    "smile": ".KHSSSSSSSKSSSSSSSHK..",
    "sleep": ".KHSSSSSSSKSSSSSSSHK..",
    "open": ".KHSSSSSSKMKSSSSSSHK..",
}

# ---- 스킨: 머리 윗부분 8줄 · 몸통 5줄 · 소매 글자 · 색표만 바꾼다(얼굴·다리·동작은 공통) ----
SKINS = {
    "pigeon": {
        "label": "비둘기 후드",
        "top": BODY[:8],
        "torso": BODY[17:22],
        "sleeve": "U",
        "pal": {},
    },
    "bandana": {
        "label": "빨간 두건",
        "top": [
            "......KKKKKKKKKK......",
            "....KKRRRRRRRRRRKK....",
            "...KRRZZRRRRRRRRRRK...",
            "..KRRRRRRRRRRRRRRRRK..",
            "..KrrrrrrrrrrrrrrrrKKK",
            ".KHHHHHHHHHHHHHHHHHKRK",
            ".KHHHhHHHHHHHHHhHHHKrRK",
            ".KHHSSHHHSSSSHHHSHHK.K",
        ],
        "torso": [
            "....KKKKKKKKKKKKK.....",
            "....KTTTTTTTTTTTK.....",
            "...KSKTTTtTTTTTKSK....",
            "...KSKTTTTTTTTTKSK....",
            "....KKQQQQQQQQQKK.....",
        ],
        "sleeve": "T",
        "pal": {"Q": "#4a72c4", "q": "#36569c"},
    },
    "helmet": {
        "label": "광부 헬멧",
        "top": [
            "......KKKKKKKKKK......",
            "....KKYYYYYYYYYYKK....",
            "...KYYYYYYYYYYYYYYKKK.",
            "..KYYYYYYYYYYYYYYYKLLK",
            "..KyyyyyyyyyyyyyyyKllK",
            ".KKKKKKKKKKKKKKKKKKKKK",
            ".KHHHHHHHHHHHHHHHHHK..",
            ".KHHSSHHHSSSSHHHSHHK..",
        ],
        "torso": [
            "....KKKKKKKKKKKKK.....",
            "....KOOKCCCCCKOOK.....",
            "...KSKOCCWCCCCOKSK....",
            "...KSKOCCCCCCCOKSK....",
            "....KKCCCCCCCCCKK.....",
        ],
        "sleeve": "O",
        "pal": {"Y": "#ffd23f", "y": "#e3a51e", "L": "#fff6a8", "l": "#ffe066", "O": "#ff8a4c",
                "C": "#4f86e8", "Q": "#4f86e8", "q": "#3866c2"},
    },
    "cathood": {
        "label": "고양이 후드",
        "top": [
            "..KK............KK....",
            ".KIIK..KKKKKK..KIIK...",
            ".KIPIKKIIIIIIKKIPIK...",
            "..KIIIIIIIIIIIIIIIIK..",
            "..KIIIIIIIIIIIIIIIIK..",
            ".KIIIIIIIIIIIIIIIIIIK.",
            "KiKHHHHHHHHHHHHHHHHKiK",
            "KiKHHSSHHHSSSSHHHSHKiK",
        ],
        "torso": [
            "....KKKKKKKKKKKKK.....",
            "....KJJJJJJJJJJJK.....",
            "...KJKJJWJJJWJJKJK....",
            "...KSKJJWJJJWJJKSK....",
            "....KKjjjjjjjjjKK.....",
        ],
        "sleeve": "J",
        "pal": {"I": "#f7a8c8", "i": "#e284ad", "J": "#5fd3b0", "j": "#3fae8e", "Q": "#8b6f5a", "q": "#6b5444"},
    },
}
SKIN_PAL = {}

ARM = [  # 곡괭이를 세워 든 팔(아래 끝이 어깨)
    "..KKKKKKK...",
    ".KgggwggKK..",
    "KgKKKDKKgK..",
    "KK..KDK.KK..",
    "....KDK.....",
    "....KDK.....",
    "....KDK.....",
    "....KDK.....",
    "....KDK.....",
    "...KSSSK....",
    "...KSSSK....",
    "...KUUUK....",
]

MUSH = [  # 얼굴 없는 평범한 주황 버섯
    ".......KKKKKKKK.......",
    ".....KKAAAAAAAAKK.....",
    "....KAAUUAAAAAAAAK....",
    "...KAAUUUAAAAAAAAAK...",
    "..KAAAUAAAAAAAAAAAAK..",
    "..KAAAAAAAAAAAAAAAaK..",
    ".KaAAAAAAAAAAAAAAAaaK.",
    ".KaaaaaaaaaaaaaaaaaaK.",
    "..KKKKKKKKKKKKKKKKKK..",
    "......KVVVVVVVK.......",
    "......KVVVVVVvK.......",
    "......KVVVVVVvK.......",
    ".....KKVVVVVVvKK......",
    ".....KKKKKKKKKKK......",
]
MUSH_PAL = {"A": "#ff8c3a", "a": "#d9621f", "U": "#ffc995", "V": "#fff1dc", "v": "#e6cfa9", "X": "#a8541f"}

# 단계별로 패는 자리(가로, 세로, 반지름) — 0: 멀쩡, 4: 그루터기만
BITES = {
    0: [],
    1: [(1, 4, 3.2)],
    2: [(1, 4, 5.4)],
    3: [(1, 4, 6.8), (10, -1, 3.6)],
    4: [(1, 4, 9.5), (11, -2, 6.0), (19, 3, 3.0)],
}


def mush_rows(stage):
    grid = [list(r) for r in MUSH]
    h, w = len(grid), max(len(r) for r in grid)
    for r in grid:
        r.extend("." * (w - len(r)))
    bites = BITES[stage]
    inside = lambda x, y: any((x - bx) ** 2 + (y - by) ** 2 <= rr * rr for bx, by, rr in bites)
    cap_rows = range(0, 9)  # 갓(줄기는 마지막 단계에서만 조금)
    for y in range(h):
        for x in range(w):
            if grid[y][x] != "." and (y in cap_rows or stage == 4 and y < 10) and inside(x, y):
                grid[y][x] = "."
    # 패인 가장자리: 남은 칸 중 빈 칸과 맞닿은 곳을 외곽선, 그 안쪽 한 칸은 진한 단면
    out = [r[:] for r in grid]
    for y in range(h):
        for x in range(w):
            if grid[y][x] in ".K":
                continue
            near = [grid[yy][xx] if 0 <= yy < h and 0 <= xx < w else "." for xx, yy in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))]
            if "." in near and inside(x - 1, y) | inside(x + 1, y) | inside(x, y - 1) | inside(x, y + 1):
                out[y][x] = "K"
            elif bites and any(inside(x + dx, y + dy) for dx in (-2, 2) for dy in (-2, 0, 2)) and grid[y][x] in "AaU":
                out[y][x] = "X"
    return ["".join(r) for r in out]


WEAR = 0


def pix(rows, ox, oy, extra=None):
    pal = {**PAL, **SKIN_PAL, **(extra or {})}
    out = []
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch in pal:
                out.append(f'<rect x="{ox + x * PX}" y="{oy + y * PX}" width="{PX}" height="{PX}" fill="{pal[ch]}"/>')
    return "".join(out)


W, H = 240, 110
GROUND = 92
MX, MY = 64, GROUND - len(BODY) * PX
SHOULDER = (MX + 16 * PX + 1, MY + 19 * PX)
RX, RY = 154, GROUND - len(MUSH) * PX
MUSH_BASE = (RX + 11 * PX, GROUND)
NECK = 17  # 이 줄부터 몸
LEGS_B = [  # 앞발을 내딛은 자세(마지막 두 줄 대신)
    "....KSSK....KSSK......",
    "....KBBBK...KBBBK.....",
]
FEET = (MX + 9 * PX, GROUND)
NECK_PT = (MX + 10 * PX, MY + NECK * PX)


def scene(css, eyes, mouth, mode):
    rows = [r.format(eyes1=EYES[eyes][0], eyes2=EYES[eyes][1], eyes3=EYES[eyes][2], mouth=MOUTH[mouth]) for r in BODY]
    sx, sy = SHOULDER
    arm_x = sx - 4.5 * PX
    arm_y = sy - len(ARM) * PX + PX
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" shape-rendering="crispEdges">',
        f"<style>{css}</style>",
        '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#d8f1ff"/></linearGradient></defs>',
        f'<rect width="{W}" height="{H}" fill="url(#sky)"/>',
        '<g class="cloud" fill="#ffffff">' + "".join(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}"/>' for x, y, w, h in
            [(20, 14, 30, 6), (26, 8, 15, 6), (170, 20, 27, 6), (176, 14, 12, 6), (110, 6, 18, 5)]) + "</g>",
        f'<rect x="0" y="{GROUND}" width="{W}" height="{H - GROUND}" fill="#b2733f"/>',
        f'<rect x="0" y="{GROUND + 8}" width="{W}" height="{H - GROUND - 8}" fill="#8f5630"/>',
        f'<rect x="0" y="{GROUND}" width="{W}" height="5" fill="#6fd14a"/>',
        f'<rect x="0" y="{GROUND + 5}" width="{W}" height="2" fill="#3f9a2f"/>',
        "".join(f'<rect x="{x}" y="{GROUND - 3}" width="3" height="3" fill="#6fd14a"/>' for x in range(4, W, 23)),
        "".join(f'<rect x="{x}" y="{GROUND + 12}" width="6" height="3" fill="#a96a3a"/>' for x in range(12, W, 41)),
        f'<ellipse cx="{MUSH_BASE[0]}" cy="{GROUND + 1}" rx="24" ry="3" fill="#00000030"/>',
        f'<g class="rock">{pix(mush_rows(WEAR), RX, RY, MUSH_PAL)}</g>',
        mode.get("chips", ""),
        f'<ellipse cx="{MX + 9 * PX}" cy="{GROUND + 1}" rx="22" ry="3" fill="#00000030"/>',
        mode.get("fx", ""),
    ]
    arm = f'<g class="arm">{pix(ARM, arm_x, arm_y)}</g>' if mode.get("arm") else ""
    head = f'<g class="head">{pix(rows[:NECK], MX, MY)}</g>'
    torso = rows[NECK:-2]
    body = f'<g class="body">{pix(torso, MX, MY + NECK * PX)}</g>'
    ly = MY + (len(rows) - 2) * PX
    legs = f'<g class="legA">{pix(rows[-2:], MX, ly)}</g><g class="legB">{pix(LEGS_B, MX, ly)}</g>'
    parts.append(f'<g class="miner"><g class="rig">{legs}{body}{head}{arm}</g></g>')
    parts.append(mode.get("over", ""))
    head_end = 3  # svg·style·defs 뒤부터 흔들리는 세계
    return "".join(parts[:head_end]) + '<g class="world">' + "".join(parts[head_end:]) + "</g></svg>"


def css_work(d, fast):
    sx, sy = SHOULDER
    bx, by = MUSH_BASE
    fx, fy = FEET
    nx, ny = NECK_PT
    return f"""
.rig{{transform-origin:{fx}px {fy}px;animation:lunge {d}s cubic-bezier(.5,0,.3,1) infinite}}
@keyframes lunge{{0%,100%{{transform:rotate(-4deg)}}38%{{transform:rotate(-9deg) translateX(-2px)}}48%{{transform:rotate(8deg) translateX(4px)}}58%{{transform:rotate(5deg) translateX(3px)}}78%{{transform:rotate(-2deg)}}}}
.head{{transform-origin:{nx}px {ny}px;animation:nod {d}s ease-out infinite}}
@keyframes nod{{0%,46%{{transform:none}}53%{{transform:rotate(7deg) translateY(2px)}}66%{{transform:rotate(-3deg)}}82%{{transform:none}}}}
.arm{{transform-origin:{sx}px {sy}px;animation:swing {d}s cubic-bezier(.55,0,.35,1) infinite}}
@keyframes swing{{0%,100%{{transform:rotate(30deg)}}38%{{transform:rotate(-10deg)}}48%{{transform:rotate(84deg)}}58%{{transform:rotate(78deg)}}}}
.rock{{transform-origin:{bx}px {by}px;animation:squish {d}s steps(1) infinite}}
@keyframes squish{{0%,46%,74%,100%{{transform:none}}48%{{transform:scale(1.2,.76)}}55%{{transform:scale(.9,1.14) translateY(-6px)}}63%{{transform:scale(1.05,.95)}}68%{{transform:scale(.98,1.02) translateY(-1px)}}}}
.chip{{opacity:0;animation:fly {d}s steps(6) infinite}}
@keyframes fly{{0%,46%{{opacity:0;transform:none}}49%{{opacity:1}}100%{{opacity:0;transform:translate(var(--dx),var(--dy))}}}}
.spark{{opacity:0;animation:pop {d}s steps(1) infinite}}
@keyframes pop{{0%,46%{{opacity:0}}47%,58%{{opacity:1}}59%,100%{{opacity:0}}}}
.dust{{opacity:0;animation:dust {d}s steps(5) infinite}}
@keyframes dust{{0%,46%{{opacity:0;transform:none}}50%{{opacity:1}}100%{{opacity:0;transform:translate(var(--dx),-7px)}}}}
.hit{{opacity:0;animation:hit {d}s steps(8) infinite}}
@keyframes hit{{0%,46%{{opacity:0;transform:none}}50%{{opacity:1;transform:translateY(-2px)}}88%{{opacity:1;transform:translateY(-16px)}}100%{{opacity:0;transform:translateY(-18px)}}}}
.legA{{animation:stepA {d}s steps(1) infinite}} @keyframes stepA{{0%,45%{{opacity:1}}47%,74%{{opacity:0}}76%,100%{{opacity:1}}}}
.legB{{opacity:0;animation:stepB {d}s steps(1) infinite}} @keyframes stepB{{0%,45%{{opacity:0}}47%,74%{{opacity:1}}76%,100%{{opacity:0}}}}
.cloud{{animation:drift 18s linear infinite}} @keyframes drift{{to{{transform:translateX(12px)}}}}
{".world{animation:quake " + str(d) + "s steps(1) infinite} @keyframes quake{0%,47%,57%,100%{transform:none}49%{transform:translate(2px,1px)}53%{transform:translate(-2px,-1px)}}" if fast else ""}
{".sweat{animation:drip .7s steps(4) infinite} @keyframes drip{0%{opacity:0;transform:none}25%{opacity:1}100%{opacity:0;transform:translate(-3px,9px)}}" if fast else ""}
{".speed{animation:blink .3s steps(2) infinite} @keyframes blink{50%{opacity:0}}" if fast else ""}
"""


CSS_IDLE = f"""
.miner{{animation:breathe 2.4s steps(2) infinite}} @keyframes breathe{{50%{{transform:translateY(1px)}}}}
.head{{transform-origin:{NECK_PT[0]}px {NECK_PT[1]}px;animation:doze 3.6s ease-in-out infinite}}
@keyframes doze{{0%,55%{{transform:none}}68%,84%{{transform:rotate(9deg) translateY(2px)}}90%{{transform:rotate(-2deg)}}100%{{transform:none}}}}
.z{{opacity:0;animation:float 3s steps(6) infinite}} .z2{{animation-delay:1s}} .z3{{animation-delay:2s}}
@keyframes float{{0%{{opacity:0;transform:none}}25%{{opacity:1}}100%{{opacity:0;transform:translate(9px,-12px)}}}}
.cloud{{animation:drift 30s linear infinite}} @keyframes drift{{to{{transform:translateX(12px)}}}}
.legA{{animation:shiftA 5s steps(1) infinite}} @keyframes shiftA{{0%,59%{{opacity:1}}60%,100%{{opacity:0}}}}
.legB{{opacity:0;animation:shiftB 5s steps(1) infinite}} @keyframes shiftB{{0%,59%{{opacity:0}}60%,100%{{opacity:1}}}}
"""


def chips(fast):
    pts = [(-30, -26, "#ff8c3a"), (-18, -34, "#fff1dc"), (-40, -12, "#ffc995")]
    if fast:
        pts += [(-10, -40, "#ff8c3a"), (-46, -24, "#ffe066")]
    x0, y0 = RX + 6, RY + 12
    out = "".join(
        f'<rect class="chip" style="--dx:{dx}px;--dy:{dy}px" x="{x0}" y="{y0}" width="4" height="4" fill="{c}" stroke="#2a1d1f" stroke-width="1"/>'
        for dx, dy, c in pts)
    s = [(0, -6), (0, 6), (-6, 0), (6, 0), (-3, -3), (3, 3), (-3, 3), (3, -3)]
    star = "".join(f'<rect x="{x0 - 2 + dx}" y="{y0 - 6 + dy}" width="3" height="3" fill="#fff38a"/>' for dx, dy in s)
    star += f'<rect x="{x0 - 3}" y="{y0 - 7}" width="5" height="5" fill="#ffffff"/>'
    return out + f'<g class="spark">{star}</g>'


def impact_fx():
    fx, fy = FEET
    dust = "".join(
        f'<rect class="dust" style="--dx:{dx}px" x="{fx + ox}" y="{fy - 4}" width="{w}" height="3" fill="#e9dcc6" stroke="#a98f6c" stroke-width=".6"/>'
        for ox, dx, w in [(-14, -10, 5), (-8, -5, 4), (8, 5, 4), (13, 10, 5)])
    hx, hy = RX + 30, RY - 10
    plus = [(1, 0), (0, 1), (1, 1), (2, 1), (1, 2)]
    one = [(4, 0), (5, 0), (5, 1), (5, 2), (5, 3), (4, 3), (6, 3)]
    num = "".join(f'<rect x="{hx + x * 3}" y="{hy + y * 3}" width="3" height="3" fill="#ffe14d" stroke="#2a1d1f" stroke-width=".8"/>'
                  for x, y in plus + one)
    return dust + f'<g class="hit">{num}</g>'


def zzz():
    x, y = MX + 18 * PX, MY + 2
    letters = [(0, 8, 7, "z1"), (10, 0, 9, "z2"), (22, -10, 11, "z3")]
    out = []
    for dx, dy, s, cls in letters:
        bx, by = x + dx, y + dy
        out.append(
            f'<g class="z {cls}" fill="#ffffff" stroke="#2a1d1f" stroke-width="1">'
            f'<rect x="{bx}" y="{by}" width="{s}" height="3"/><rect x="{bx + s - 4}" y="{by + 3}" width="3" height="{s - 6}"/>'
            f'<rect x="{bx}" y="{by + s - 3}" width="{s}" height="3"/></g>')
    return "".join(out)


def pick_on_ground():
    x, y = MX - 30, GROUND - 9
    return ('<g>' + "".join(f'<rect x="{x + i * 3}" y="{y + 6}" width="3" height="3" fill="#a06a3c"/>' for i in range(8))
            + f'<rect x="{x + 21}" y="{y - 3}" width="3" height="12" fill="#c3c9d4"/><rect x="{x + 24}" y="{y}" width="3" height="6" fill="#eef1f6"/></g>')


def sweat():
    x, y = MX + 2 * PX, MY + 9 * PX
    return f'<g class="sweat"><rect x="{x}" y="{y}" width="3" height="3" fill="#7fd6ff"/><rect x="{x}" y="{y + 3}" width="3" height="3" fill="#bdeaff"/></g>'


def speed_lines():
    x, y = MX - 12, MY + 30
    return '<g class="speed" fill="#ffffff">' + "".join(
        f'<rect x="{x - w}" y="{y + i * 9}" width="{w}" height="2"/>' for i, w in enumerate([10, 16, 8])) + "</g>"


def write(name, svg):
    OUT.mkdir(exist_ok=True)
    (OUT / f"miner-{name}.svg").write_text(svg, encoding="utf-8")


BASE_BODY = list(BODY)
BASE_ARM = list(ARM)
for SKIN, SK in SKINS.items():
    BODY = SK["top"] + BASE_BODY[8:17] + SK["torso"] + BASE_BODY[22:]
    ARM = BASE_ARM[:-1] + [f"...K{SK['sleeve'] * 3}K...."]
    SKIN_PAL = SK["pal"]
    for WEAR in range(5):
        def write(name, svg, _w=WEAR):
            OUT.mkdir(exist_ok=True)
            (OUT / f"miner-{SKIN}-{name}-w{_w}.svg").write_text(svg, encoding="utf-8")

        write("idle", scene(CSS_IDLE, "sleep", "sleep", {"over": zzz() + pick_on_ground()}))
        write("slow", scene(css_work(1.8, False), "happy", "smile", {"arm": True, "chips": chips(False), "fx": impact_fx()}))
        write("normal", scene(css_work(0.95, False), "open", "smile", {"arm": True, "chips": chips(False), "fx": impact_fx()}))
        write("fast", scene(css_work(0.45, True), "focus", "open",
                            {"arm": True, "chips": chips(True), "fx": impact_fx(), "over": sweat() + speed_lines()}))
        write("tired", scene(css_work(2.6, False) + ".sweat{animation:drip 1.2s steps(4) infinite} @keyframes drip{0%{opacity:0;transform:none}25%{opacity:1}100%{opacity:0;transform:translate(-3px,9px)}}",
                             "tired", "open", {"arm": True, "chips": chips(False), "fx": impact_fx(), "over": sweat()}))
print("ok")
