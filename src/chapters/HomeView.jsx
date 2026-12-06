import { useEffect, useState } from 'react'
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react'
import { DESK_ITEMS_BY_ROLE, DESK_ROLES } from '../data/deskData'

const DURATION = 4500
const SCAN_END = 1700
const clamp = (value) => Math.max(0, Math.min(1, value))
const easeOut = (value) => 1 - (1 - clamp(value)) ** 3

// Every visual state is derived from time, so seeking and replaying are deterministic.
function frameAt(time, reducedMotion) {
  return {
    scanning: time < SCAN_END,
    entrance: reducedMotion ? 1 : easeOut(time / 420),
    scan: clamp(time / SCAN_END),
    paper: reducedMotion ? 1 : easeOut((time - SCAN_END) / 320),
    row: (index) => reducedMotion ? 1 : clamp((time - 1850 - index * 460) / 360),
  }
}

function Material({ item, compact = false }) {
  return (
    <div className={`desk-material material-${item.kind} ${compact ? 'material-compact' : ''}`}>
      {item.kind === 'receipt' && <span className="paper-staple" aria-hidden="true" />}
      {item.kind === 'phone' && <span className="phone-speaker" aria-hidden="true" />}
      <div className="material-heading">
        <span className="material-badge">{item.badge}</span>
        <h3>{item.title}</h3>
      </div>
      <div className="material-lines">
        {item.previewLines.map((line, index) => (
          <p key={line} className={index === item.previewLines.length - 1 ? 'material-last-line' : ''}>{line}</p>
        ))}
      </div>
    </div>
  )
}

export function HomeView({ onNavigate }) {
  const [role, setRole] = useState('all')
  const [selectedId, setSelectedId] = useState('chat')
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [timeline, setTimeline] = useState(() => ({ time: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? DURATION : 0, playing: !window.matchMedia('(prefers-reduced-motion: reduce)').matches }))
  const [dragOver, setDragOver] = useState(false)
  const items = DESK_ITEMS_BY_ROLE[role]
  const selected = items.find((item) => item.id === selectedId) || items[0]
  const frame = frameAt(timeline.time, reducedMotion)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = (event) => {
      setReducedMotion(event.matches)
      if (event.matches) setTimeline({ time: DURATION, playing: false })
    }
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    if (!timeline.playing) return
    let requestId
    let previousTime
    const tick = (timestamp) => {
      const elapsed = previousTime === undefined ? 0 : timestamp - previousTime
      previousTime = timestamp
      setTimeline((previous) => {
        const time = Math.min(DURATION, previous.time + elapsed)
        return { time, playing: time < DURATION }
      })
      requestId = requestAnimationFrame(tick)
    }
    requestId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(requestId)
  }, [timeline.playing])

  const processItem = (item) => {
    setSelectedId(item.id)
    setDragOver(false)
    setTimeline({ time: reducedMotion ? DURATION : 0, playing: !reducedMotion })
  }
  const changeRole = (id) => {
    setRole(id)
    processItem(DESK_ITEMS_BY_ROLE[id][0])
  }
  const replay = () => setTimeline({ time: reducedMotion ? DURATION : 0, playing: !reducedMotion })

  return (
    <section className="desk-home" aria-labelledby="desk-title">
      <h1 id="desk-title" className="text-3xl sm:text-4xl font-bold text-[#1E1B18] text-center leading-snug tracking-tight">桌上哪件活最烦？拖到中间交给 AI</h1>
      <div className="desk-role-switch" role="group" aria-label="选择岗位桌面">
        {DESK_ROLES.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={role === id} onClick={() => changeRole(id)} className={role === id ? 'role-active' : ''}>{label}</button>
        ))}
      </div>

      <div className="desk-layout">
        <div className="ai-processor bg-gradient-to-b from-[#252723] to-[#191B18]">
          <div className="processor-header">
            <span className="processor-name"><span className="processor-light" aria-hidden="true" />AI 处理台</span>
            <span className="processor-hint">4.5s · 点击或拖入换一件</span>
          </div>
          <div
            className={`processor-slot ${dragOver ? 'slot-dragover' : ''}`}
            aria-label="AI 处理槽，可拖入桌面物品"
            onDragOver={(event) => {
              if (!event.dataTransfer.types.includes('application/x-ai-desk-item')) return
              event.preventDefault()
              event.dataTransfer.dropEffect = 'copy'
              setDragOver(true)
            }}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragOver(false) }}
            onDrop={(event) => {
              event.preventDefault()
              setDragOver(false)
              const item = items.find((entry) => entry.id === event.dataTransfer.getData('application/x-ai-desk-item'))
              if (item) processItem(item)
            }}
          >
            {frame.scanning ? (
              <div className="processor-source" style={{ opacity: frame.entrance, transform: `translateY(${(1 - frame.entrance) * -24}px) scale(${0.96 + frame.entrance * 0.04})` }}>
                <Material item={selected} compact />
                {!reducedMotion && <div className="desk-scan-beam" aria-hidden="true" style={{ transform: `translateY(${frame.scan * 290}px)` }} />}
              </div>
            ) : (
              <article className="processor-result receipt-sawtooth" style={{ opacity: frame.paper, transform: `translateY(${(1 - frame.paper) * 14}px)` }} aria-label={selected.resultTitle}>
                <div className="result-heading">
                  <h2>{selected.resultTitle}</h2>
                  <span className="result-stamp">{selected.stamp}</span>
                </div>
                <ul className="result-rows">
                  {selected.resultRows.map((row, index) => (
                    <li key={row.text} className={row.highlight ? 'result-highlight' : ''} style={{ opacity: frame.row(index), transform: `translateY(${(1 - frame.row(index)) * 5}px)` }}>
                      <span>{row.text}</span>
                      <strong>{row.metric}</strong>
                    </li>
                  ))}
                </ul>
                <p className="result-evidence">{selected.evidenceNote}</p>
              </article>
            )}
          </div>
          <div className="processor-controls">
            <button type="button" aria-label={timeline.playing ? '暂停' : '播放'} onClick={() => setTimeline((previous) => previous.playing ? { ...previous, playing: false } : { time: previous.time >= DURATION ? 0 : previous.time, playing: true })}>
              {timeline.playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>
            <button type="button" aria-label="重播" onClick={replay}><RotateCcw size={16} aria-hidden="true" /></button>
            <input type="range" min="0" max={DURATION} step="10" value={timeline.time} aria-label="处理进度" aria-valuetext={`${(timeline.time / 1000).toFixed(1)} 秒，共 4.5 秒`} onChange={(event) => setTimeline({ time: Number(event.target.value), playing: false })} />
            <span className="processor-time">{(timeline.time / 1000).toFixed(1)} / 4.5s</span>
          </div>
          <button type="button" className="desk-primary bg-[#2C5545]" onClick={() => onNavigate('step1', selected.promptSample)}>从第一步开始：选对工具<ArrowRight size={17} aria-hidden="true" /></button>
          <p className="sr-only" role="status">{selected.title}：{timeline.time >= DURATION ? '处理完成' : frame.scanning ? '正在扫描' : '正在整理结果'}</p>
        </div>

        <div className="desk-objects" role="group" aria-label={`${DESK_ROLES.find((entry) => entry.id === role).label}的四件日常工作`}>
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              draggable
              className={`desk-object object-position-${index} ${selected.id === item.id ? 'object-selected' : ''}`}
              aria-pressed={selected.id === item.id}
              aria-label={`处理${item.title}`}
              onClick={() => processItem(item)}
              onDragStart={(event) => {
                event.dataTransfer.setData('application/x-ai-desk-item', item.id)
                event.dataTransfer.effectAllowed = 'copy'
              }}
              onDragEnd={() => setDragOver(false)}
            ><Material item={item} /></button>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HomeView
