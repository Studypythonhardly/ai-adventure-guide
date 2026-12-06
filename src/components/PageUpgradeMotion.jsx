import { useEffect, useState } from 'react'
import { Check, Copy, Pause, Play, RotateCcw } from 'lucide-react'
import { copyText } from '../lib/browser'

const DURATION = 6000
const clamp = (v) => Math.max(0, Math.min(1, v))
const easeOut = (v) => 1 - (1 - clamp(v)) ** 3

const DESIGN_PROMPT = `请把这份月度业务数据做成一个高级感的单页网页汇报：
1. 背景用柔和的暖米白色（#F5EFE3），卡片用暖白（#FDFBF7）配极细边框，不要刺眼纯白和彩色渐变；
2. 去掉多余小字和装饰标签，把核心结论与异常指标放大放在最显眼的位置；
3. 生成单个 .html 文件，让我双击就能在浏览器里直接打开演示。`

export function PageUpgradeMotion() {
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const [timeline, setTimeline] = useState(() => ({
    time: reducedMotion ? DURATION : 0,
    playing: !reducedMotion,
  }))
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!timeline.playing) return undefined
    let rafId
    let prev
    const tick = (now) => {
      const dt = prev === undefined ? 0 : now - prev
      prev = now
      setTimeline((cur) => {
        const next = Math.min(DURATION, cur.time + dt)
        return { time: next, playing: next < DURATION }
      })
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [timeline.playing])

  const t = timeline.time
  const isUpgraded = t >= 2200
  const reveal = reducedMotion ? 1 : easeOut((t - 2200) / 520)
  const bar1 = reducedMotion ? 84 : Math.round(easeOut((t - 2700) / 900) * 84)
  const bar2 = reducedMotion ? 56 : Math.round(easeOut((t - 3100) / 900) * 56)

  const handleCopy = async () => {
    if (await copyText(DESIGN_PROMPT)) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    }
  }

  return (
    <section className="mb-8 rounded-2xl bg-[#1C1E1B] text-[#F5F1E9] p-5 sm:p-6 border border-white/10 shadow-[0_16px_38px_rgba(30,24,16,0.16)] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#F5F1E9]">
            教 AI 做出高级感页面：普通表格 6 秒蜕变演示
          </h2>
          <p className="text-sm text-[#A8A399] mt-1">
            不用懂设计，只要把配色、留白和重点说清楚，AI 就能帮你把枯燥表格变成可直接汇报的网页。
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="px-4 py-2 rounded-lg bg-[#2C5545] hover:bg-[#224336] text-[#F7F4EC] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          <span>{copied ? '已复制同款审美提问' : '复制同款审美提问'}</span>
        </button>
      </div>

      {/* Recessed Remotion-style stage */}
      <div className="rounded-xl bg-[#131512] border border-white/10 p-4 sm:p-5 min-h-[210px] flex items-center justify-center">
        {!isUpgraded ? (
          <div className="w-full max-w-lg rounded bg-white text-[#333] p-4 border border-[#CCC] space-y-2">
            <div className="text-xs font-bold text-[#666]">原始枯燥表格（改造前）</div>
            <table className="w-full text-xs border-collapse border border-[#BBB]">
              <thead>
                <tr className="bg-[#EEE]">
                  <th className="border border-[#BBB] p-1.5 text-left">区域</th>
                  <th className="border border-[#BBB] p-1.5 text-right">本月业绩</th>
                  <th className="border border-[#BBB] p-1.5 text-right">环比</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-[#BBB] p-1.5">华东区</td>
                  <td className="border border-[#BBB] p-1.5 text-right">142 万</td>
                  <td className="border border-[#BBB] p-1.5 text-right">+14%</td>
                </tr>
                <tr>
                  <td className="border border-[#BBB] p-1.5">华南区</td>
                  <td className="border border-[#BBB] p-1.5 text-right">89 万</td>
                  <td className="border border-[#BBB] p-1.5 text-right">-38%</td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div
            className="w-full max-w-2xl rounded-xl bg-[#FDFBF7] text-[#1E1B18] p-5 border border-[#E3DCD0] space-y-4"
            style={{ opacity: reveal, transform: `translateY(${(1 - reveal) * 10}px)` }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base sm:text-lg font-bold">6 月区域经营简报</h3>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded border border-[#BE452A] text-[#BE452A]">
                1 处需重点复盘
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg bg-[#F4EFE6] space-y-2">
                <div className="flex justify-between text-xs font-semibold text-[#625A50]">
                  <span>华东大区</span>
                  <span className="text-[#2C5545]">142 万 (+14%)</span>
                </div>
                <div className="h-2 rounded bg-[#E3DCD0] overflow-hidden">
                  <div className="h-full bg-[#2C5545]" style={{ width: `${bar1}%` }} />
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#FDF0EB] space-y-2">
                <div className="flex justify-between text-xs font-semibold text-[#9A331B]">
                  <span>华南大区</span>
                  <span>89 万 (-38%)</span>
                </div>
                <div className="h-2 rounded bg-[#F5D6CB] overflow-hidden">
                  <div className="h-full bg-[#BE452A]" style={{ width: `${bar2}%` }} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Timeline Controls */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={timeline.playing ? '暂停演示' : '播放演示'}
          onClick={() =>
            setTimeline((cur) =>
              cur.playing ? { ...cur, playing: false } : { time: cur.time >= DURATION ? 0 : cur.time, playing: true }
            )
          }
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
        >
          {timeline.playing ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
        </button>
        <button
          type="button"
          aria-label="重播演示"
          onClick={() => setTimeline({ time: reducedMotion ? DURATION : 0, playing: !reducedMotion })}
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <input
          type="range"
          min="0"
          max={DURATION}
          step="20"
          value={timeline.time}
          aria-label="页面蜕变进度"
          onChange={(e) => setTimeline({ time: Number(e.target.value), playing: false })}
          className="flex-1"
        />
        <span className="font-mono text-xs text-[#A8A399] tabular-nums">
          {(t / 1000).toFixed(1)} / 6.0s
        </span>
      </div>
    </section>
  )
}

export default PageUpgradeMotion
