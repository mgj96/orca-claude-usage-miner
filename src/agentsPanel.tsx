import { atom, Badge, Box, Button, Heading, IconButton, plugin, read, RelativeTime, Row, set, Stack, Text, type PanelContext } from 'orca'
import type { LiveAgent, LiveSnapshot } from './protocol'

const live = atom<LiveSnapshot | null>(null)
const busy = atom<string | null>(null)

const seenKey = (a: LiveAgent) => `${a.key}@${a.startedAt}`

export function setup(ctx: PanelContext): void {
  ctx.subscriptions.push(plugin.on('agents.changed', (s) => set(live, s)))
  void plugin.request('agents.get').then((s) => set(live, s))
}

async function refresh(): Promise<void> {
  set(busy, 'refresh')
  try {
    set(live, await plugin.request('agents.refresh', undefined, { timeoutMs: 30000 }))
  } finally {
    set(busy, null)
  }
}

async function open(a: LiveAgent): Promise<void> {
  set(busy, a.key)
  try {
    await plugin.request('agents.open', {
      workspaceId: a.workspaceId,
      terminalId: a.terminalId,
      seen: a.state === 'done' ? seenKey(a) : undefined
    })
  } finally {
    set(busy, null)
  }
}

async function dismiss(a: LiveAgent): Promise<void> {
  set(busy, a.key)
  try {
    await plugin.request('agents.dismiss', { seen: seenKey(a) })
  } finally {
    set(busy, null)
  }
}

const KIND: Record<string, string> = { claude: 'Claude', codex: 'Codex', opencode: 'OpenCode', gemini: 'Gemini', devin: 'Devin' }
const fmtTokens = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n))

function Card(props: { a: LiveAgent }) {
  const { a } = props
  const working = read(busy)
  const tone = a.state === 'working' ? 'accent' : a.state === 'needs' ? 'warning' : a.interrupted ? 'neutral' : 'success'
  const status =
    a.state === 'working' ? '부터 작업 중' : a.state === 'needs' ? '부터 내 답 기다림' : a.interrupted ? '중단됨' : '끝남'
  return (
    <Box border={tone === 'neutral' ? true : tone} radius="md" padding="sm">
      <Stack gap="xs">
        <Row justify="between" align="center">
          <Row gap="xs" align="center">
            <Badge tone={tone}>{a.agent ? KIND[a.agent] ?? a.agent : '에이전트'}</Badge>
            <Text size="xs" muted>
              <RelativeTime at={a.startedAt} /> {status}
            </Text>
          </Row>
          <Row gap="xs" align="center">
            {a.state === 'done' ? (
              <IconButton icon="check" label="확인만 하기" tooltip="가지 않고 확인한 것으로" size="xs" disabled={working !== null} onPress={() => dismiss(a)} />
            ) : null}
            <Button size="xs" variant={a.state === 'working' ? 'outline' : 'solid'} tone={a.state === 'working' ? undefined : tone} icon="next" disabled={working !== null} onPress={() => open(a)}>
              {working === a.key ? '이동 중…' : a.state === 'working' ? '이동' : '확인'}
            </Button>
          </Row>
        </Row>
        <Text weight="semibold" truncate>
          {a.title ?? a.question ?? '(제목 없음)'}
        </Text>
        {a.question ? (
          <Text size="xs" truncate>
            {`Q  ${a.question}`}
          </Text>
        ) : null}
        {a.answer ? (
          <Text size="xs" muted truncate>
            {`A  ${a.answer}`}
          </Text>
        ) : null}
        {a.tool ? (
          <Text size="xs" tone="accent" truncate>
            {`▶ 지금: ${a.tool}`}
          </Text>
        ) : null}
        {a.tokens != null ? (
          <Text size="xs" muted>
            {`토큰 ${fmtTokens(a.tokens)} · 메시지 ${a.messages ?? '-'}`}
          </Text>
        ) : null}
        <Text size="xs" muted truncate>
          {a.project ? `${a.project} · ` : ''}
          {a.workspace}
          {a.branch ? ` · ${a.branch}` : ''}
        </Text>
      </Stack>
    </Box>
  )
}

function Section(props: { title: string; tone: 'accent' | 'success'; items: LiveAgent[]; empty: string }) {
  const { title, tone, items, empty } = props
  return (
    <Stack gap="sm">
      <Row gap="xs" align="center">
        <Text weight="semibold">{title}</Text>
        <Badge tone={items.length ? tone : 'neutral'}>{String(items.length)}</Badge>
      </Row>
      {items.length ? (
        items.map((a) => <Card a={a} />)
      ) : (
        <Text size="xs" muted>
          {empty}
        </Text>
      )}
    </Stack>
  )
}

export default function AgentsPanel() {
  const s = read(live)
  const working = s?.agents.filter((a) => a.state === 'working') ?? []
  const check = (s?.agents.filter((a) => a.state !== 'working') ?? []).sort((x, y) =>
    x.state === y.state ? y.startedAt - x.startedAt : x.state === 'needs' ? -1 : 1
  )
  return (
    <Stack gap="md">
      <Row justify="between" align="center">
        <Heading level={2}>에이전트</Heading>
        <IconButton icon="refresh" label="새로 고침" tooltip="지금 다시 읽기" disabled={read(busy) !== null} onPress={refresh} />
      </Row>
      {!s ? <Text muted>읽는 중…</Text> : null}
      {s?.error ? <Text tone="warning">⚠ {s.error}</Text> : null}
      {s ? <Section title="작업 중" tone="accent" items={working} empty="지금 작업 중인 에이전트가 없습니다." /> : null}
      {s ? (
        <Section title="확인 필요" tone="success" items={check} empty="확인할 결과가 없습니다. 끝난 에이전트는 가서 보면 여기서 빠집니다." />
      ) : null}
      {s?.fetchedAt ? (
        <Text muted size="xs">
          상태가 바뀌면 바로 갱신 · 20초마다 보완 · 마지막 <RelativeTime at={s.fetchedAt} />
        </Text>
      ) : null}
    </Stack>
  )
}
