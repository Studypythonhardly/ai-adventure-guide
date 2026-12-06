import { useMemo, useState } from 'react'
import { ArrowRight, Check, Copy, LockKeyhole, RotateCcw } from 'lucide-react'
import { DIALOGUE_SCENARIOS, buildCustomScenario } from '../data/homeDialogueData'

const ROUTE_STATIONS = [
  { id: 'step1', label: '1. 选对工具', chapterId: 'ch3' },
  { id: 'step2', label: '2. 把话说清楚', chapterId: 'ch4' },
  { id: 'step3', label: '3. 用得稳不翻车', chapterId: 'ch6' },
  { id: 'step4', label: '4. 做页面和小工具', chapterId: 'ch5' },
]

export function HomeView({ onNavigate, completedSteps = [], freeBrowse = false, onToggleFreeBrowse = () => {} }) {
  const [scenarioId, setScenarioId] = useState(DIALOGUE_SCENARIOS[0].id)
  const [customTaskText, setCustomTaskText] = useState('')
  const [activeCustomTask, setActiveCustomTask] = useState('')
  const [visibleRounds, setVisibleRounds] = useState(1)
  const [copiedRound, setCopiedRound] = useState(null)
  const [routeNotice, setRouteNotice] = useState('')
  const customScenario = useMemo(() => buildCustomScenario(activeCustomTask), [activeCustomTask])
  const scenario = activeCustomTask ? customScenario : DIALOGUE_SCENARIOS.find(({ id }) => id === scenarioId) || DIALOGUE_SCENARIOS[0]
  const finished = visibleRounds >= scenario.rounds.length

  const chooseScenario = (id) => {
    setScenarioId(id)
    setActiveCustomTask('')
    setVisibleRounds(1)
  }

  const assembleCustom = (event) => {
    event.preventDefault()
    if (!customTaskText.trim()) return
    setActiveCustomTask(customTaskText.trim())
    setVisibleRounds(1)
  }

  const copyPrompt = async (text, round) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedRound(round)
      window.setTimeout(() => setCopiedRound(null), 1600)
    } catch {
      setCopiedRound(null)
    }
  }

  const enterStation = (station, index) => {
    if (freeBrowse || index === 0 || completedSteps.includes(ROUTE_STATIONS[index - 1].chapterId)) {
      setRouteNotice('')
      onNavigate(station.id)
      return
    }
    const prevStation = ROUTE_STATIONS[Math.max(0, index - 1)]
    setRouteNotice(`先完成「${prevStation.label}」，或开启自由浏览后再进入。`)
  }

  return (
    <div className="px-5 pt-8 sm:px-8 sm:pt-10">
      <section className="mx-auto max-w-5xl" aria-labelledby="desk-title">
        <header className="mx-auto mb-8 max-w-4xl text-center sm:mb-10">
          <h1 id="desk-title" className="text-4xl font-extrabold leading-[1.12] tracking-tight text-[#181512] sm:text-5xl lg:text-[56px]">
            别只问一句，看 AI 怎么三轮把活干完
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-[#5D564E] sm:text-lg">
            输入或点选一件日常工作，体验真实的多轮对话过程，直接带走提问和工具建议。
          </p>
        </header>

        <section className="overflow-hidden rounded-2xl bg-[#181614] text-[#FAF7F2]" aria-label="AI 三轮对话工坊">
          <form onSubmit={assembleCustom} className="flex flex-col gap-3 border-b border-[rgba(250,247,242,0.12)] p-5 sm:p-6 lg:flex-row">
            <label className="sr-only" htmlFor="custom-work-task">输入自定义工作难题</label>
            <input
              id="custom-work-task"
              value={customTaskText}
              onChange={(event) => setCustomTaskText(event.target.value)}
              placeholder="说说你现在最想让 AI 帮忙的工作"
              className="min-h-12 min-w-0 flex-1 rounded-lg border border-[rgba(250,247,242,0.2)] bg-[#211F1C] px-4 text-base text-[#FAF7F2] placeholder:text-[#B2AAA0] focus:border-[#78A990] focus:outline-none"
            />
            <button type="submit" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-[#1F5C45] px-5 text-base font-semibold text-white transition-colors hover:bg-[#287456]">
              组装三轮对话
            </button>
          </form>

          <div className="flex flex-wrap gap-x-6 gap-y-2 border-b border-[rgba(250,247,242,0.12)] px-5 py-3 sm:px-6" role="tablist" aria-label="选择实战场景">
            {DIALOGUE_SCENARIOS.map((item) => (
              <button
                key={item.id}
                id={`scenario-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={!activeCustomTask && scenarioId === item.id}
                onClick={() => chooseScenario(item.id)}
                className={`border-b-2 py-2 text-sm transition-colors ${!activeCustomTask && scenarioId === item.id ? 'border-[#83B49A] font-semibold text-white' : 'border-transparent text-[#BEB7AE] hover:text-white'}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-12">
            <section className="min-w-0 border-b border-[rgba(250,247,242,0.12)] p-5 sm:p-7 lg:col-span-8 lg:border-b-0 lg:border-r lg:border-[rgba(250,247,242,0.12)]" role="tabpanel" aria-labelledby={activeCustomTask ? undefined : `scenario-tab-${scenario.id}`}>
              <div className="space-y-7">
                {scenario.rounds.slice(0, visibleRounds).map((round) => (
                  <article key={`${scenario.id}-${round.round}`} className="border-b border-[rgba(250,247,242,0.12)] pb-7 last:border-b-0 last:pb-0">
                    <h2 className="mb-4 text-base font-semibold text-[#B5D5C2]">{round.stageLabel}</h2>
                    <div className="mb-3 flex items-start justify-between gap-4">
                      <p className="whitespace-pre-line text-base leading-7 text-[#FAF7F2]">{round.userPrompt}</p>
                      <button
                        type="button"
                        onClick={() => copyPrompt(round.userPrompt, round.round)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-sm text-[#C9C1B7] transition-colors hover:bg-white/10 hover:text-white"
                      >
                        {copiedRound === round.round ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                        {copiedRound === round.round ? '已复制' : '复制这句'}
                      </button>
                    </div>
                    <div className="border-l-2 border-[#1F5C45] pl-4">
                      <p className="mb-2 text-sm font-semibold text-[#8EB89F]">AI 回复</p>
                      <p className="whitespace-pre-line text-base leading-7 text-[#E4DED5]">{round.aiReply}</p>
                    </div>
                  </article>
                ))}
              </div>
              <div className="mt-7">
                {finished ? (
                  <button type="button" onClick={() => setVisibleRounds(1)} className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#1F5C45] px-5 text-base font-semibold text-white transition-colors hover:bg-[#287456]">
                    已完成本次实战 · 重看 <RotateCcw size={17} aria-hidden="true" />
                  </button>
                ) : (
                  <button type="button" onClick={() => setVisibleRounds((rounds) => Math.min(rounds + 1, scenario.rounds.length))} className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#1F5C45] px-5 text-base font-semibold text-white transition-colors hover:bg-[#287456]">
                    {visibleRounds === 1 ? '继续第 2 轮追问 →' : '继续第 3 轮定稿 →'}
                  </button>
                )}
              </div>
            </section>

            <aside className="p-5 sm:p-7 lg:col-span-4">
              <section>
                <h2 className="text-base font-bold text-white">推荐打开</h2>
                <p className="mt-3 text-base font-semibold leading-6 text-[#B5D5C2]">{scenario.toolName}</p>
                <p className="mt-2 text-sm leading-6 text-[#D0C9BF]">{scenario.toolReason}</p>
              </section>
              <section className="mt-6 border-t border-[rgba(250,247,242,0.12)] pt-5">
                <h2 className="text-base font-bold text-white">发之前记住</h2>
                <p className="mt-3 text-sm leading-6 text-[#D0C9BF]">{scenario.safetyTip}</p>
              </section>
              <section className="mt-6 border-t border-[rgba(250,247,242,0.12)] pt-5">
                <h2 className="text-base font-bold text-white">当前轮次</h2>
                <ol className="mt-3 flex items-center gap-3 text-sm tabular-nums text-[#A9A197]" aria-label={`已展示 ${visibleRounds} / 3 轮`}>
                  {[1, 2, 3].map((round, index) => (
                    <li key={round} className="flex items-center gap-3">
                      <span className={round <= visibleRounds ? 'font-bold text-[#A8D0B6]' : ''}>{round}</span>
                      {index < 2 && <span aria-hidden="true" className="text-[#6D675F]">→</span>}
                    </li>
                  ))}
                </ol>
              </section>
            </aside>
          </div>
        </section>
      </section>

      <section className="mx-auto mt-16 max-w-5xl pb-12" aria-labelledby="route-title">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="route-title" className="text-2xl font-extrabold tracking-tight text-[#181512]">学习路线地图</h2>
          <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-[#5D564E]">
            <span>自由浏览</span>
            <input type="checkbox" checked={freeBrowse} onChange={onToggleFreeBrowse} className="peer sr-only" />
            <span aria-hidden="true" className={`relative h-6 w-11 rounded-full transition-colors after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform ${freeBrowse ? 'bg-[#1F5C45] after:translate-x-5' : 'bg-[#B8B0A6]'}`} />
            <span className="sr-only">{freeBrowse ? '已开启自由浏览' : '已关闭自由浏览'}</span>
          </label>
        </div>

        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ROUTE_STATIONS.map((station, index) => {
            const isComplete = completedSteps.includes(station.chapterId)
            const unlocked = freeBrowse || index === 0 || completedSteps.includes(ROUTE_STATIONS[index - 1].chapterId)
            return (
              <li key={station.id} className="relative min-w-0">
                {index < ROUTE_STATIONS.length - 1 && <span aria-hidden="true" className="absolute left-5 top-5 hidden h-px w-[calc(100%+1.5rem)] bg-[#C9C0B5] lg:block" />}
                <button
                  type="button"
                  aria-disabled={!unlocked}
                  onClick={() => enterStation(station, index)}
                  className={`relative flex min-h-32 w-full flex-col items-start gap-3 border-t-2 pt-4 text-left transition-colors ${unlocked ? 'border-[#1F5C45] text-[#181512] hover:text-[#1F5C45]' : 'border-[#D7D0C7] text-[#8E877F]'}`}
                >
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${isComplete ? 'bg-[#1F5C45] text-white' : unlocked ? 'bg-[#E7EFE9] text-[#1F5C45]' : 'bg-[#E9E5E0] text-[#817A72]'}`}>
                    {isComplete ? <Check size={20} aria-hidden="true" /> : unlocked ? <span className="text-base font-bold tabular-nums">{index + 1}</span> : <LockKeyhole size={18} aria-hidden="true" />}
                  </span>
                  <span className="text-base font-bold">{station.label}</span>
                  <span className={`text-sm ${isComplete ? 'font-semibold text-[#1F5C45]' : unlocked ? 'text-[#5D564E]' : 'text-[#817A72]'}`}>
                    {isComplete ? '已通过' : unlocked ? '进入学习' : '完成上一站后解锁'}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        {routeNotice && <p className="mt-4 text-sm text-[#C84B28]" role="status">{routeNotice}</p>}
        <button type="button" onClick={() => onNavigate('step1')} className="mt-7 inline-flex items-center gap-2 text-base font-semibold text-[#1F5C45] transition-colors hover:text-[#174734]">
          从当前可进入的站点开始 <ArrowRight size={18} aria-hidden="true" />
        </button>
      </section>
    </div>
  )
}

export default HomeView
