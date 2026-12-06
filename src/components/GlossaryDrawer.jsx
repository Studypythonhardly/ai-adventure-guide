import { useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, Search, X } from 'lucide-react'
import { GLOSSARY_TERMS } from '../data/courseData'

const EXTRA_TERMS = [
  {
    id: 'vibe-coding',
    term: 'Vibe Coding（氛围编程）',
    category: '实用技巧',
    oneLiner: '不会写代码，也能用大白话指挥 AI 帮你做出可运行的网页或小工具。',
    audiences: {
      kid5: '就像跟积木机器人说“帮我搭一座带滑梯的城堡”，不用自己一块块拼。',
      beginner: '你负责说清楚想要什么功能、什么配色，AI 负责写代码；边看效果边用大白话让它改。',
      worker: '适合快速制作个人排期看板、数据汇报单页等轻量工具；涉及多人账号和资金的系统仍需专业研发把关。',
    },
  },
  {
    id: 'softmax',
    term: 'Softmax（概率分配）',
    category: '核心原理',
    oneLiner: 'AI 内部把成千上万个候选词折算成“各自被选中的概率”的一道计算。',
    audiences: {
      kid5: '就像给桌上的糖果排好中奖概率，越好吃的占的转盘面积越大。',
      beginner: '不需要懂公式，只要知道它负责决定“下一个字最可能是哪个”，配合温度（Temperature）控制回答稳重还是发散。',
      worker: '理解它就能明白：AI 是在算“最像合理回答的词”，而不是去数据库里查绝对真理，所以关键数字必须人工复核。',
    },
  },
]

const ALL_TERMS = [...GLOSSARY_TERMS, ...EXTRA_TERMS]
const CATEGORIES = ['全部', '核心原理', '实用技巧', '2026 前沿', '行业常识', '避坑必懂']
const LEVELS = [
  { id: 'beginner', label: '大白话' },
  { id: 'kid5', label: '生活比喻' },
  { id: 'worker', label: '职场用法' },
]

export function GlossaryDrawer({ open, onClose }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('全部')
  const [level, setLevel] = useState('beginner')
  const inputRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60)
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_TERMS.filter((item) => {
      if (category !== '全部' && item.category !== category) return false
      if (!q) return true
      return (
        item.term.toLowerCase().includes(q) ||
        item.oneLiner.toLowerCase().includes(q) ||
        item.audiences.beginner.toLowerCase().includes(q) ||
        item.audiences.worker.toLowerCase().includes(q)
      )
    })
  }, [query, category])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="AI 专业词搜索库">
      <button
        type="button"
        onClick={onClose}
        aria-label="关闭术语搜索库"
        className="fixed inset-0 bg-[#1E1B18]/35 backdrop-blur-[1px] cursor-pointer"
      />

      <aside className="relative z-10 w-full max-w-lg h-full bg-[#FDFBF7] border-l border-[#1E1B18]/12 shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-[#E5DDD0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#2C5545]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-[#1E1B18]">AI 专业词搜索库</h2>
              <p className="text-xs text-[#625A50]">遇到不懂的英文或黑话，随时在这里搜大白话解释</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#625A50] hover:text-[#1E1B18] hover:bg-[#F4EFE6] cursor-pointer"
            aria-label="关闭"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-4 border-b border-[#E5DDD0] space-y-3 bg-[#F7F3EB]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8C8275] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜中英文词，如：Prompt、Token、RAG、幻觉、温度..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FDFBF7] border border-[#DDD5C7] text-sm text-[#1E1B18] placeholder:text-[#8C8275] focus:outline-none focus:border-[#2C5545]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="术语分类">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    category === cat
                      ? 'bg-[#2C5545] text-[#F7F4EC]'
                      : 'bg-[#FDFBF7] text-[#625A50] border border-[#E3DCD0] hover:text-[#1E1B18]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg bg-[#EAE3D5] p-0.5" role="group" aria-label="解释风格">
              {LEVELS.map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => setLevel(lv.id)}
                  className={`px-2 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    level === lv.id ? 'bg-[#FDFBF7] text-[#1E1B18] font-semibold' : 'text-[#625A50]'
                  }`}
                >
                  {lv.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#625A50]">
              没找到匹配的专业词，试试搜索 “Prompt”、“RAG” 或 “幻觉”。
            </p>
          ) : (
            filtered.map((item) => (
              <article
                key={item.id}
                className="p-4 rounded-xl bg-[#F7F3EB] border border-[#E5DDD0] space-y-2"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#1E1B18]">{item.term}</h3>
                  <span className="text-[11px] font-medium text-[#625A50] shrink-0">{item.category}</span>
                </div>
                <p className="text-sm font-medium text-[#2C5545] leading-relaxed">{item.oneLiner}</p>
                <p className="text-xs sm:text-sm text-[#4A443B] leading-relaxed">{item.audiences[level]}</p>
              </article>
            ))
          )}
        </div>
      </aside>
    </div>
  )
}

export default GlossaryDrawer
