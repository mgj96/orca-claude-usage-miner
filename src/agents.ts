import type { OrcaWorkerApi } from 'orca/worker'
import type { LiveAgent, LiveSnapshot } from './protocol'

type Run = (args: string[]) => Promise<string>

const DONE_KEEP_MS = 12 * 3600 * 1000 // 끝난 지 이보다 오래된 건 «확인 필요»에서 뺀다

const clean = (s: unknown, max: number) => {
  if (typeof s !== 'string' || !s.trim()) return null
  const t = s
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`#>|]+/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
  const first = t.split(/(?<=[.!?。]|다\.|요\.)\s/)[0] || t
  return first.length > max ? first.slice(0, max - 1) + '…' : first
}

/** 확인 표시: 세션 + 그 상태가 시작된 시각. 같은 세션이 다시 끝나면 새 확인이 필요하다 */
export const seenKey = (a: { key: string; startedAt: number }) => `${a.key}@${a.startedAt}`

// 작업 중 + 확인이 필요한(끝났거나 내 답을 기다리는) 에이전트를 모든 워크스페이스에서 모은다
export async function fetchLive(orca: OrcaWorkerApi, run: Run, seen: Set<string>): Promise<LiveSnapshot> {
  const call = orca.host.call as (m: string, p?: unknown) => Promise<any>
  const ps = JSON.parse(await run(['worktree', 'ps', '--json', '--limit', '100'])).result
  const sessions = new Map<string, { tokens: number; messages: number }>()
  try {
    const h = await call('agent.listSessions', { limit: 200 })
    for (const x of h.sessions as any[]) sessions.set(x.sessionId, { tokens: x.totalTokens, messages: x.messageCount })
  } catch (e) {
    orca.log(`세션 기록 읽기 실패: ${e}`)
  }
  // 세션 기록과 짝 맞추기: agents.list 의 sessionId 를 상태 시작 시각으로 찾는다
  const byStart = new Map<number, string>()
  try {
    const { workspaces } = await call('workspace.list', { includeStatus: true })
    await Promise.all(
      (workspaces as any[])
        .filter((w) => w.status && w.status.state !== 'inactive')
        .map(async (w) => {
          const r = await call('agents.list', { workspaceId: w.id })
          for (const a of r.agents as any[]) if (a.sessionId) byStart.set(a.stateStartedAt, a.sessionId)
        })
    )
  } catch {}

  const now = Date.now()
  const agents: LiveAgent[] = []
  let busyWorkspaces = 0
  for (const w of ps.worktrees as any[]) {
    const list = (w.agents ?? []) as any[]
    if (list.some((a) => a.state === 'working')) busyWorkspaces++
    for (const a of list) {
      const state = a.state === 'working' ? 'working' : a.state === 'done' ? 'done' : a.state === 'blocked' || a.state === 'waiting' ? 'needs' : null
      if (!state) continue
      const sid = a.orcaSessionId ?? null
      const key = sid ?? a.paneKey
      const startedAt = a.stateStartedAt
      if (state === 'done') {
        if (now - startedAt > DONE_KEEP_MS) continue
        if (seen.has(seenKey({ key, startedAt }))) continue
        if (!w.unread && w.isActive) continue // 지금 보고 있는 워크스페이스에서 끝난 건 이미 본 것으로
      }
      const s = (sid ? sessions.get(sid) : undefined) ?? sessions.get(byStart.get(startedAt) ?? '')
      agents.push({
        key,
        state,
        interrupted: !!a.interrupted,
        workspaceId: w.worktreeId,
        workspace: w.displayName || w.branch || w.path,
        project: typeof w.repo === 'string' ? w.repo : w.repo?.displayName ?? w.repo?.name ?? null,
        branch: w.branch || null,
        terminalId: null,
        agent: a.agentType ?? null,
        title: clean(a.conversationName ?? a.taskTitle ?? a.displayName ?? a.activity?.title, 60),
        task: null,
        question: clean(a.prompt, 70),
        answer: clean(a.lastAssistantMessage, 80),
        tool: state === 'working' ? a.toolName ?? null : null,
        tokens: s?.tokens ?? null,
        messages: s?.messages ?? null,
        startedAt
      })
    }
  }
  agents.sort((x, y) => x.startedAt - y.startedAt)
  return { agents, workingWorkspaces: busyWorkspaces, fetchedAt: now, error: null }
}
