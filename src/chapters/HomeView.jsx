import { useMemo, useState } from 'react'
import { ArrowRight, Check, Copy, LockKeyhole, RotateCcw } from 'lucide-react'
import { DIALOGUE_SCENARIOS, buildCustomScenario } from '../data/homeDialogueData'

const ROUTE_STATIONS = [
  { id: 'step1', label: '选对工具', gain: '按场景 1 秒挑顺手 AI', chapterId: 'ch3' },
  { id: 'step2', label: '把话说清楚', gain: '4 要素提问 + 25 模板', chapterId: 'ch4' },
  { id: 'step3', label: '用得稳不翻车', gain: '3 步排错 + 隐私打码', chapterId: 'ch6' },
  { id: 'step4', label: '做页面和小工具', gain: '表格变汇报页 + 下载看板', chapterId: 'ch5' },
]

const BTN_PRIMARY =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-6 text-base font-semibold text-white transition-colors hover:bg-[#174734] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C45]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FDFBF7]'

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

  const isUnlocked = (index) => freeBrowse || index === 0 || completedSteps.includes(ROUTE_STATIONS[index - 1].chapterId)
  const currentIndex = ROUTE_STATIONS.findIndex((station, index) => isUnlocked(index) && !completedSteps.includes(station.chapterId))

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
    if (isUnlocked(index)) {
      setRouteNotice('')
      onNavigate(station.id)
      return
    }
    const prevStation = ROUTE_STATIONS[Math.max(0, index - 1)]
    setRouteNotice(`先完成「${prevStation.label}」，或开启自由浏览后再进入。`)
  }

  return (
    <div className="px-5 pb-8 pt-10 sm:px-8 sm:pt-14">
      <section className="mx-auto max-w-5xl" aria-labelledby="desk-title">
        <header className="mx-auto mb-10 max-w-4xl text-center sm:mb-12">
          <h1
            id="desk-title"
            className="text-3xl font-extrabold leading-[1.22] tracking-tight text-[#2A2520] sm:text-4xl lg:whitespace-nowrap lg:text-[46px]"
          >
            别只问一句，看 AI 怎么三轮把活干完
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#6B6259] sm:text-lg">
            输入或点选一件日常工作，体验真实的多轮对话过程，直接带走提问和工具建议。
          </p>
        </header>

        <section
          className="overflow-hidden rounded-3xl border border-[#E5DDD0] bg-[#FDFBF7] shadow-[0_1px_2px_rgba(74,55,35,0.05),0_24px_48px_-24px_rgba(74,55,35,0.22)]"
          aria-label="AI 三轮对话工坊"
        >
          <form onSubmit={assembleCustom} className="flex flex-col gap-3 border-b border-[#EDE6DA] p-5 sm:p-6 lg:flex-row">
            <label className="sr-only" htmlFor="custom-work-task">输入自定义工作难题</label>
            <input
              id="custom-work-task"
              value={customTaskText}
              onChange={(event) => setCustomTaskText(event.target.value)}
              placeholder="说说你现在最想让 AI 帮忙的工作"
              className="min-h-12 min-w-0 flex-1 rounded-xl border border-[#E5DDD0] bg-white px-4 text-base text-[#2A2520] placeholder:text-[#9A9086] focus:border-[#1F5C45] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/15"
            />
            <button type="submit" className={BTN_PRIMARY}>
              组装三轮对话
            </button>
          </form>

          <div className="flex flex-wrap gap-2 border-b border-[#EDE6DA] px-5 py-4 sm:px-6" role="tablist" aria-label="选择实战场景">
            {DIALOGUE_SCENARIOS.map((item) => {
              const selected = !activeCustomTask && scenarioId === item.id
              return (
                <button
                  key={item.id}
                  id={`scenario-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => chooseScenario(item.id)}
                  className={`rounded-full px-4 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C45]/40 ${
                    selected ? 'bg-[#1F5C45] font-semibold text-white' : 'bg-[#F4EFE6] text-[#5D564E] hover:bg-[#EDE6DA] hover:text-[#2A2520]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          <div className="grid lg:grid-cols-12">
            <section
              className="min-w-0 p-5 sm:p-7 lg:col-span-8"
              role="tabpanel"
              aria-labelledby={activeCustomTask ? undefined : `scenario-tab-${scenario.id}`}
            >
              <div className="space-y-9">
                {scenario.rounds.slice(0, visibleRounds).map((round) => (
                  <article key={`${scenario.id}-${round.round}`} className="space-y-4">
                    <h2 className="text-sm font-semibold text-[#1F5C45]">{round.stageLabel}</h2>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-[#6B6259]">你发的话</span>
                        <button
                          type="button"
                          onClick={() => copyPrompt(round.userPrompt, round.round)}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-sm text-[#6B6259] transition-colors hover:bg-[#F4EFE6] hover:text-[#2A2520] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C45]/40"
                        >
                          {copiedRound === round.round ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                          {copiedRound === round.round ? '已复制' : '复制这句'}
                        </button>
                      </div>
                      <p className="whitespace-pre-line rounded-2xl rounded-tl-md bg-[#F4EFE6] px-5 py-4 text-base leading-7 text-[#2A2520]">
                        {round.userPrompt}
                      </p>
                    </div>

                    <div className="rounded-r-xl border-l-[3px] border-[#1F5C45] bg-[#FFFEFC] py-4 pl-5 pr-5">
                      <p className="mb-2 text-sm font-semibold text-[#1F5C45]">AI 真实回复</p>
                      <p className="whitespace-pre-line text-base leading-7 text-[#2A2520]">{round.aiReply}</p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-8">
                {finished ? (
                  <button type="button" onClick={() => setVisibleRounds(1)} className={BTN_PRIMARY}>
                    已完成本次实战 · 重看 <RotateCcw size={17} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setVisibleRounds((rounds) => Math.min(rounds + 1, scenario.rounds.length))}
                    className={BTN_PRIMARY}
                  >
                    {visibleRounds === 1 ? '继续第 2 轮追问' : '继续第 3 轮定稿'} <ArrowRight size={17} aria-hidden="true" />
                  </button>
                )}
              </div>
            </section>

            <aside className="space-y-7 border-t border-[#EDE6DA] bg-[#F8F4EC] p-5 sm:p-7 lg:col-span-4 lg:border-l lg:border-t-0">
              <section>
                <h2 className="text-base font-bold text-[#2A2520]">推荐打开</h2>
                <p className="mt-3 text-base font-semibold leading-6 text-[#1F5C45]">{scenario.toolName}</p>
                <p className="mt-2 text-sm leading-6 text-[#5D564E]">{scenario.toolReason}</p>
              </section>

              <section>
                <h2 className="text-base font-bold text-[#2A2520]">发之前记住</h2>
                <p className="mt-3 text-sm leading-6 text-[#5D564E]">{scenario.safetyTip}</p>
              </section>

              <section>
                <h2 className="text-base font-bold text-[#2A2520]">当前轮次</h2>
                <ol className="mt-3 flex items-center gap-2" aria-label={`已展示 ${visibleRounds} / 3 轮`}>
                  {[1, 2, 3].map((round, index) => {
                    const reached = round <= visibleRounds
                    return (
                      <li key={round} className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold tabular-nums transition-colors ${
                            reached ? 'bg-[#1F5C45] text-white' : 'bg-[#EAE3D8] text-[#7A7168]'
                          }`}
                        >
                          {round}
                        </span>
                        {index < 2 && (
                          <span aria-hidden="true" className={`h-px w-6 ${round < visibleRounds ? 'bg-[#1F5C45]' : 'bg-[#D7CEC1]'}`} />
                        )}
                      </li>
                    )
                  })}
                </ol>
              </section>
            </aside>
          </div>
        </section>
      </section>

      <section className="mx-auto mt-20 max-w-5xl pb-16" aria-labelledby="route-title">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 id="route-title" className="text-2xl font-extrabold tracking-tight text-[#2A2520] sm:text-3xl">
              学习路线地图
            </h2>
            <p className="mt-2 text-base text-[#6B6259]">四站按顺序走，每站带走一个能马上用上的收获。</p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-[#5D564E]">
            <span>自由浏览</span>
            <input type="checkbox" checked={freeBrowse} onChange={onToggleFreeBrowse} className="peer sr-only" />
            <span
              aria-hidden="true"
              className={`relative h-6 w-11 rounded-full transition-colors after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-focus-visible:ring-2 peer-focus-visible:ring-[#1F5C45]/40 ${
                freeBrowse ? 'bg-[#1F5C45] after:translate-x-5' : 'bg-[#C9BFB2]'
              }`}
            />
            <span className="sr-only">{freeBrowse ? '已开启自由浏览' : '已关闭自由浏览'}</span>
          </label>
        </div>

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {ROUTE_STATIONS.map((station, index) => {
            const isComplete = completedSteps.includes(station.chapterId)
            const unlocked = isUnlocked(index)
            const isCurrent = index === currentIndex
            const prevComplete = index > 0 && completedSteps.includes(ROUTE_STATIONS[index - 1].chapterId)

            const cardClass = isCurrent
              ? 'border-[#1F5C45] ring-1 ring-[#1F5C45] bg-[#FDFBF7] shadow-[0_16px_32px_-20px_rgba(31,92,69,0.5)]'
              : unlocked
                ? 'border-[#E5DDD0] bg-[#FDFBF7] shadow-[0_1px_2px_rgba(74,55,35,0.04)] hover:border-[#B9C9BE]'
                : 'border-[#E5DDD0] bg-[#F3EFE9] cursor-not-allowed'

            const circleClass = isComplete
              ? 'bg-[#1F5C45] text-white'
              : unlocked
                ? 'bg-[#E7EFE9] text-[#1F5C45]'
                : 'bg-[#E6E0D7] text-[#7A7168]'

            return (
              <li key={station.id} className="relative min-w-0">
                {index < ROUTE_STATIONS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-full top-10 hidden h-px w-5 lg:block xl:w-6 ${prevComplete ? 'bg-[#1F5C45]' : 'bg-[#D7CEC1]'}`}
                  />
                )}
                <button
                  type="button"
                  aria-disabled={!unlocked}
                  onClick={() => enterStation(station, index)}
                  className={`flex h-full min-h-56 w-full flex-col items-start gap-4 rounded-2xl border p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C45]/40 ${cardClass}`}
                >
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${circleClass}`}>
                    {isComplete ? (
                      <Check size={20} aria-hidden="true" />
                    ) : unlocked ? (
                      <span className="text-base font-bold tabular-nums">{index + 1}</span>
                    ) : (
                      <LockKeyhole size={18} aria-hidden="true" />
                    )}
                  </span>
                  <span className={`text-lg font-bold leading-snug ${unlocked ? 'text-[#2A2520]' : 'text-[#7A7168]'}`}>{station.label}</span>
                  <span className={`text-sm leading-6 ${unlocked ? 'text-[#5D564E]' : 'text-[#7A7168]'}`}>收获：{station.gain}</span>
                  <span
                    className={`mt-auto inline-flex items-center gap-1.5 text-sm font-semibold ${
                      isComplete ? 'text-[#1F5C45]' : isCurrent ? 'text-[#1F5C45]' : unlocked ? 'text-[#5D564E]' : 'text-[#7A7168]'
                    }`}
                  >
                    {isComplete ? '已通过' : isCurrent ? '继续学习 →' : unlocked ? '进入学习' : '完成上一站后解锁'}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        {routeNotice && (
          <p className="mt-5 text-sm font-medium text-[#A4471F]" role="status">
            {routeNotice}
          </p>
        )}

        <button
          type="button"
          onClick={() => onNavigate('step1')}
          className="mt-8 inline-flex items-center gap-2 rounded-md text-base font-semibold text-[#1F5C45] transition-colors hover:text-[#174734] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C45]/40"
        >
          从当前可进入的站点开始 <ArrowRight size={18} aria-hidden="true" />
        </button>
      </section>
    </div>
  )
}

export default HomeView
