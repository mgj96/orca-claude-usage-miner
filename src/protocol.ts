export {}

export type UsageWindow = { pct: number | null; resetAt: number | null }
export type AccountView = {
  id: string
  label: string
  plan: string | null
  active: boolean
  error: string | null
  five: UsageWindow
  week: UsageWindow
  /** 5시간 사용률이 시간당 몇 %p 오르는지. 표본이 모자라면 null */
  ratePerHour: number | null
  /** 이 속도면 5시간 한도(100%)에 닿는 시각. 초기화가 먼저면 null */
  fullAt: number | null
  /** 속도를 내려면 몇 분 더 모아야 하는지. 이번 5시간 구간에 사용이 없으면 null */
  measuringLeftMin: number | null
  /** 새로 읽기에 실패해 앞선 값을 보여 주는 중이면 그 이유 */
  stale: string | null
  /** 속도를 잰 기준: 5시간 한도 또는(5시간 한도가 없는 계정) 주간 한도 */
  basis: 'five' | 'week' | null
  /** 사용률이 한 번에 크게 뛴 마지막 시각(5시간 3%p·주간 1%p 이상) */
  surgeAt: number | null
}
export type Snapshot = { accounts: AccountView[]; updatedAt: number | null }

export type LiveAgent = {
  key: string
  /** working 작업 중 · done 끝나서 확인 필요 · needs 내 답을 기다림 */
  state: 'working' | 'done' | 'needs'
  interrupted: boolean
  workspaceId: string
  workspace: string
  project: string | null
  branch: string | null
  terminalId: string | null
  agent: string | null
  title: string | null
  task: string | null
  question: string | null
  answer: string | null
  tool: string | null
  tokens: number | null
  messages: number | null
  startedAt: number
}
export type LiveSnapshot = { agents: LiveAgent[]; workingWorkspaces: number; fetchedAt: number | null; error: string | null }
export type FxEvent = { kind: 'clear' | 'miss' | 'reset'; label: string; account: string | null }

declare module 'orca' {
  interface PluginRequests {
    'usage.get': { output: Snapshot }
    'usage.refresh': { output: Snapshot }
    'agents.get': { output: LiveSnapshot }
    'agents.refresh': { output: LiveSnapshot }
    'agents.open': { input: { workspaceId: string; terminalId: string | null; seen?: string }; output: { ok: boolean } }
    'agents.dismiss': { input: { seen: string }; output: { ok: boolean } }
    'account.select': { input: { id: string }; output: { message: string } }
  }
  interface PluginPanelEvents {
    'usage.changed': Snapshot
    'agents.changed': LiveSnapshot
    /** 광부가 반응할 사건: 5시간 초기화 */
    'fx.event': FxEvent
  }
}
