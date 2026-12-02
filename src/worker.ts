import type { OrcaWorkerApi } from 'orca/worker'
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import type { LiveSnapshot, Snapshot, UsageWindow } from './protocol'
import { fetchLive, seenKey } from './agents'

type Acc = { id: string; email: string; displayName?: string }
type Win = { utilization: number; resets_at: string } | null
type Usage = { five?: Win; week?: Win; plan?: string; err?: string; stale?: string }
type Slot = { id: string; label: string }

const SLOTS = 4
const bundled = join(process.env.LOCALAPPDATA ?? '', 'Programs', 'orca', 'resources', 'bin', 'orca.exe')
const ORCA = existsSync(bundled) ? bundled : 'orca'
const env = { ...process.env }
for (const k of Object.keys(env)) if (/^ELECTRON_|^NODE_OPTIONS$/.test(k)) delete env[k]

const run = (args: string[]) =>
  new Promise<string>((resolve, reject) =>
    execFile(ORCA, args, { windowsHide: true, timeout: 15000, env }, (err, out, errOut) =>
      err ? reject(new Error(`${args.join(' ')} 실패 code=${(err as any).code} ${String(errOut).slice(0, 300)}`)) : resolve(out)
    )
  )

const credPath = (id: string) =>
  id === 'system'
    ? join(homedir(), '.claude', '.credentials.json')
    : join(process.env.APPDATA ?? '', 'orca', 'claude-profiles', id, 'home', '.credentials.json')

async function fetchUsage(id: string): Promise<Usage> {
  try {
    const o = JSON.parse(readFileSync(credPath(id), 'utf8')).claudeAiOauth ?? {}
    const plan = o.subscriptionType ? String(o.subscriptionType) : undefined
    if (!o.accessToken) return { plan, err: '로그인 없음' }
    if (o.expiresAt && o.expiresAt < Date.now()) return { plan, err: '토큰 만료' }
    const r = await fetch('https://api.anthropic.com/api/oauth/usage', {
      headers: { Authorization: `Bearer ${o.accessToken}`, 'anthropic-beta': 'oauth-2025-04-20' },
      signal: AbortSignal.timeout(10000)
    })
    if (!r.ok) return { plan, err: `HTTP ${r.status}` }
    const j = await r.json()
    return { plan, five: j.five_hour, week: j.seven_day }
  } catch (e) {
    return { err: String((e as Error).message ?? e).slice(0, 60) }
  }
}

const p = (w?: Win) => (w ? Math.round(w.utilization) : null)
const pct = (w?: Win) => (p(w) === null ? '-' : `${p(w)}%`)
const bar = (w?: Win) => {
  const v = p(w)
  if (v === null) return '░░░░░░░░░░'
  const n = Math.min(10, Math.round(v / 10))
  return '█'.repeat(n) + '░'.repeat(10 - n)
}
const two = (n: number) => String(n).padStart(2, '0')
const reset = (w?: Win) => {
  if (!w?.resets_at) return ''
  const t = new Date(w.resets_at)
  const m = Math.max(0, Math.round((t.getTime() - Date.now()) / 60000))
  const left = m >= 1440 ? `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h` : m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`
  const today = new Date().toDateString() === t.toDateString()
  return `${today ? '' : `${t.getMonth() + 1}/${t.getDate()} `}${two(t.getHours())}:${two(t.getMinutes())} 초기화, ${left} 남음`
}
const PLAN: Record<string, string> = { max: 'Max', pro: 'Pro', team: 'Team', enterprise: 'Enterprise' }

export default function activate(orca: OrcaWorkerApi): void {
  let accounts: Slot[] = [{ id: 'system', label: '기본' }]
  let active = 'system'
  const usage = new Map<string, Usage>()

  const readState = async () => {
    const j = JSON.parse(await run(['account', 'list', '--json'])).result.claude
    accounts = [{ id: 'system', label: '기본' }, ...j.accounts.map((a: Acc) => ({ id: a.id, label: a.displayName || a.email }))].slice(0, SLOTS)
    active = j.activeAccountId ?? 'system'
  }

  const tooltip = (a: Slot) => {
    const u = usage.get(a.id)
    const on = a.id === active
    const plan = u?.plan ? ` (${PLAN[u.plan] ?? u.plan})` : ''
    const parts = [`${on ? '✔' : '○'} ${a.label}${plan}`]
    if (!u) parts.push('읽는 중…')
    else if (u.err) parts.push(`⚠ ${u.err}`)
    else parts.push(`5시간 ${pct(u.five)} (${reset(u.five)})`, `주간 ${pct(u.week)} (${reset(u.week)})`)
    parts.push(on ? 'Ctrl+Alt+A 다음 계정' : '클릭하면 이 계정으로')
    const s = parts.join('   │   ')
    return s.length > 256 ? s.slice(0, 255) + '…' : s
  }

  const render = async () => {
    publish()
    for (let i = 0; i < SLOTS; i++) {
      const a = accounts[i]
      if (!a) {
        await orca.host.call('statusBar.update', { id: `claude-account-${i}`, visible: false })
        continue
      }
      const u = usage.get(a.id)
      const on = a.id === active
      const worst = Math.max(p(u?.five) ?? 0, p(u?.week) ?? 0)
      const nums = !u ? '…' : u.err ? u.err : `5h ${pct(u.five)}  ·  주 ${pct(u.week)}`
      const tone = u?.err ? 'warning' : worst >= 95 ? 'danger' : worst >= 80 ? 'warning' : on ? 'accent' : 'neutral'
      await orca.host.call('statusBar.update', {
        id: `claude-account-${i}`,
        visible: true,
        icon: on ? 'check' : 'agent',
        text: `${a.label}   ${nums}`,
        tone,
        tooltip: tooltip(a)
      } as any)
    }
  }

  let updatedAt: number | null = null
  const win = (w?: Win): UsageWindow => ({ pct: p(w), resetAt: w?.resets_at ? Date.parse(w.resets_at) : null })
  const snapshot = (): Snapshot => ({
    updatedAt,
    accounts: accounts.map((a) => {
      const u = usage.get(a.id)
      return {
        id: a.id,
        label: a.label,
        plan: u?.plan ? PLAN[u.plan] ?? u.plan : null,
        active: a.id === active,
        error: !u ? '읽는 중…' : u.err ?? null,
        stale: u?.stale ?? null,
        surgeAt: surgeAt.get(a.id) ?? null,
        five: win(u?.five),
        week: win(u?.week),
        ...speed(a.id, u)
      }
    })
  })
  const publish = () => orca.panels.post('usage.changed', snapshot())

  const RATE_WINDOW = 60 * 60000
  const MIN_GAP = 3 * 60000
  const pace = new Map<string, { next: number; backoff: number }>()
  const MIN_SPAN = 10 * 60000
  type Sample = { t: number; v: number; reset: number }
  const HISTORY_FILE = join(homedir(), '.claude-usage-miner', 'usage-history.json')
  const history = new Map<string, Sample[]>()
  const surgeAt = new Map<string, number>()
  try {
    for (const [k, v] of Object.entries(JSON.parse(readFileSync(HISTORY_FILE, 'utf8')))) history.set(k, v as Sample[])
  } catch {}
  const saveHistory = () => {
    try {
      mkdirSync(dirname(HISTORY_FILE), { recursive: true })
      writeFileSync(HISTORY_FILE, JSON.stringify(Object.fromEntries(history)))
    } catch (e) {
      orca.log(`속도 기록 저장 실패: ${e}`)
    }
  }
  // 5시간 한도가 있으면 그걸로, 없으면(Max 등 주간 한도만) 주간 사용률로 속도를 잰다
  const basisOf = (u?: Usage): { basis: 'five' | 'week'; w: Win } | null =>
    u?.five ? { basis: 'five', w: u.five } : u?.week ? { basis: 'week', w: u.week } : null
  const record = (id: string, u: Usage) => {
    const b = basisOf(u)
    if (!b || !b.w) return
    const key = `${id}:${b.basis}`
    const now = Date.now()
    const reset = Math.round(Date.parse(b.w.resets_at) / 300000)
    const v = b.w.utilization
    const h = (history.get(key) ?? []).filter((s) => Math.abs(s.reset - reset) <= 1 && s.v <= v && now - s.t <= RATE_WINDOW)
    const prev = h[h.length - 1]
    if (prev && v - prev.v >= (b.basis === 'week' ? 1 : 3) && now - prev.t <= 6 * 60000) surgeAt.set(id, now)
    h.push({ t: now, v, reset })
    history.set(key, h)
  }
  const speed = (id: string, u?: Usage) => {
    const b = basisOf(u)
    const none = { ratePerHour: null, fullAt: null, measuringLeftMin: null, basis: b?.basis ?? null }
    if (!b || !b.w) return none
    const h = history.get(`${id}:${b.basis}`) ?? []
    const span = h.length ? h[h.length - 1].t - h[0].t : 0
    if (span < MIN_SPAN) return { ...none, measuringLeftMin: Math.ceil((MIN_SPAN - span) / 60000) }
    const first = h[0]
    const last = h[h.length - 1]
    const rate = Math.max(0, ((last.v - first.v) / (last.t - first.t)) * 3600000)
    const reset = Date.parse(b.w.resets_at)
    const fullAt = rate > 0.05 ? last.t + ((100 - last.v) / rate) * 3600000 : null
    return { ...none, ratePerHour: Math.round(rate * 100) / 100, fullAt: fullAt && fullAt < reset ? fullAt : null }
  }

  const refreshUsage = async () => {
    const now = Date.now()
    await Promise.all(
      accounts.map(async (a) => {
        const gate = pace.get(a.id) ?? { next: 0, backoff: 0 }
        if (now < gate.next) return
        const u = await fetchUsage(a.id)
        const prev = usage.get(a.id)
        if (u.err) {
          const limited = u.err.includes('429')
          const backoff = limited ? Math.min(30, gate.backoff ? gate.backoff * 2 : 5) : 0
          pace.set(a.id, { next: now + (limited ? backoff * 60000 : MIN_GAP), backoff })
          if (prev && !prev.err) {
            usage.set(a.id, { ...prev, stale: limited ? `요청 제한(429) · ${backoff}분 뒤 다시 읽음` : u.err })
            return
          }
          usage.set(a.id, u)
          return
        }
        pace.set(a.id, { next: now + MIN_GAP, backoff: 0 })
        if (prev?.five && u.five && Date.parse(u.five.resets_at) - Date.parse(prev.five.resets_at) > 30 * 60000)
          fx('reset', '5시간 한도 초기화', a.id)
        usage.set(a.id, u)
        record(a.id, u)
      })
    )
    saveHistory()
    updatedAt = Date.now()
  }

  orca.panels.handle('usage.get', async () => snapshot())
  orca.panels.handle('usage.refresh', async () => {
    await readState()
    await refreshUsage()
    await render()
    return snapshot()
  })
  orca.panels.handle('account.select', async ({ id }) => ({ message: await selectId(id) }))

  const selectId = async (id: string) => {
    const a = accounts.find((x) => x.id === id)
    if (!a) return '그 자리에 계정이 없습니다.'
    if (id === active) return `이미 ${a.label} 계정입니다.`
    active = id
    void render()
    await run(['account', 'select', '--agent', 'claude', '--account', id])
    return `Claude 계정 → ${a.label} (새로 여는 채팅·터미널부터)`
  }

  const wrap = (f: () => Promise<string>) => () =>
    f().catch((e) => {
      orca.log(`전환 실패: ${e}`)
      return `전환 실패: ${e}`
    })

  orca.commands.register(
    'claude-account.toggle',
    wrap(async () => {
      await readState()
      if (accounts.length < 2) return '등록된 Claude 계정이 없습니다. 설정 › AI 공급자 계정에서 추가하세요.'
      const i = accounts.findIndex((a) => a.id === active)
      return selectId(accounts[(i + 1) % accounts.length].id)
    })
  )
  orca.commands.register('claude-account.main', wrap(() => selectId('system')))
  orca.commands.register('claude-account.sub', wrap(async () => (accounts[1] ? selectId(accounts[1].id) : '등록된 계정이 없습니다.')))
  for (let i = 0; i < SLOTS; i++)
    orca.commands.register(
      `claude-account.pick${i}`,
      wrap(async () => (accounts[i] ? selectId(accounts[i].id) : '그 자리에 계정이 없습니다.'))
    )

  const fx = (kind: 'clear' | 'miss' | 'reset', label: string, account: string | null = null) =>
    orca.panels.post('fx.event', { kind, label, account })
  // 반응 시험: ~/.claude-usage-miner/fx-test.json 이 생기면 그 사건을 실제와 같은 경로로 보내고 지운다
  const FX_TEST = join(homedir(), '.claude-usage-miner', 'fx-test.json')
  setInterval(() => {
    if (!existsSync(FX_TEST)) return
    try {
      const e = JSON.parse(readFileSync(FX_TEST, 'utf8'))
      unlinkSync(FX_TEST)
      if (['reset'].includes(e.kind)) fx(e.kind, String(e.label ?? '반응 시험'), e.account ?? null)
    } catch (err) {
      orca.log(`반응 시험 파일 읽기 실패: ${err}`)
      try { unlinkSync(FX_TEST) } catch {}
    }
  }, 1000)
  // 작업 중 에이전트: 상태 바뀌는 순간 갱신 + 20초마다 보완
  let live: LiveSnapshot = { agents: [], workingWorkspaces: 0, fetchedAt: null, error: null }
  let liveTimer: ReturnType<typeof setTimeout> | null = null
  // 확인한 «끝난 에이전트» 기록 — 재시작해도 다시 뜨지 않게 파일에 둔다(12시간 지나면 정리)
  const SEEN_FILE = join(homedir(), '.claude-usage-miner', 'seen.json')
  const seen = new Map<string, number>()
  try {
    for (const [k, t] of Object.entries(JSON.parse(readFileSync(SEEN_FILE, 'utf8')))) seen.set(k, t as number)
  } catch {}
  const markSeen = (k: string) => {
    seen.set(k, Date.now())
    for (const [x, t] of seen) if (Date.now() - t > 13 * 3600 * 1000) seen.delete(x)
    try {
      mkdirSync(dirname(SEEN_FILE), { recursive: true })
      writeFileSync(SEEN_FILE, JSON.stringify(Object.fromEntries(seen)))
    } catch (e) {
      orca.log(`확인 기록 저장 실패: ${e}`)
    }
  }
  const pullLive = async () => {
    try {
      live = await fetchLive(orca, run, new Set(seen.keys()))
    } catch (e) {
      live = { ...live, error: String((e as Error).message ?? e).slice(0, 120) }
    }
    orca.panels.post('agents.changed', live)
  }
  const soon = () => {
    if (liveTimer) clearTimeout(liveTimer)
    liveTimer = setTimeout(() => void pullLive(), 400)
  }
  orca.events.on('agent.status.changed', soon)
  orca.events.on('workspace.created', soon)
  orca.events.on('workspace.removed', soon)
  orca.panels.handle('agents.get', async () => live)
  orca.panels.handle('agents.refresh', async () => {
    await pullLive()
    return live
  })
  orca.panels.handle('agents.dismiss', async ({ seen: k }) => {
    markSeen(k)
    void pullLive()
    return { ok: true }
  })
  // 직접 그 워크스페이스를 열면 거기서 끝난 에이전트는 확인한 것으로
  orca.events.on('workspace.changed', (e: any) => {
    const id = e?.context?.workspaceId
    if (!id) return
    let changed = false
    for (const a of live.agents) {
      if (a.state === 'done' && (a.workspaceId === id || a.workspaceId.startsWith(id) || id.startsWith(a.workspaceId))) {
        markSeen(seenKey(a))
        changed = true
      }
    }
    if (changed) soon()
  })
  orca.panels.handle('agents.open', async ({ workspaceId, terminalId, seen: k }) => {
    if (k) markSeen(k)
    soon()
    const call = orca.host.call as (m: string, p?: unknown) => Promise<any>
    try {
      if (terminalId) {
        const r = await call('terminal.focus', { terminalId })
        if (r?.focused !== false) return { ok: true }
      }
      await call('workspace.open', { workspaceId })
      return { ok: true }
    } catch (e) {
      orca.log(`에이전트로 이동 실패: ${e}`)
      return { ok: false }
    }
  })
  void pullLive()
  setInterval(() => void pullLive(), 20000)

  const tickState = () => readState().then(render).catch((e) => orca.log(`상태 읽기 실패: ${e}`))
  const tickUsage = () => refreshUsage().then(render).catch((e) => orca.log(`사용량 읽기 실패: ${e}`))
  void tickState().then(tickUsage)
  setInterval(tickState, 10000)
  setInterval(tickUsage, 60000)
}
