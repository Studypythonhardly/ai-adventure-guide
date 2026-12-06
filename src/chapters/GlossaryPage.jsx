import { useMemo, useState } from 'react'
import { ArrowLeft, BookOpen, Search } from 'lucide-react'
import { GLOSSARY_TERMS } from '../data/courseData'

const EXTRA_TERMS = [
  {
    id: 'vibe-coding-extra',
    term: 'Vibe Coding（氛围编程）',
    category: '实用技巧',
    oneLiner: '用自然语言描述目标和体验，让 AI 协助编写、运行和修改软件。',
    audiences: {
      kid5: '像告诉积木机器人“搭一座带滑梯的城堡”，不用自己一块块拼。',
      beginner: '你说清功能、配色和哪里不好用，AI 写代码；你看效果，再用大白话让它改。',
      worker: '适合快速制作轻量看板、汇报页和内部小工具；涉及权限、资金或多人数据的系统仍需专业开发审核。',
    },
  },
  {
    id: 'softmax-extra',
    term: 'Softmax（概率分配）',
    category: '核心原理',
    oneLiner: '把模型给候选词打的分数转换为概率，供它选择下一个词。',
    audiences: {
      kid5: '像给抽奖转盘分格子：越可能被抽中的词，分到的格子越大。',
      beginner: '模型先给下一个词打分，Softmax 把分数变成概率；温度会影响概率分布是集中还是分散。',
      worker: 'Softmax 将 logits 映射为归一化概率分布，采样时决定候选 token 的相对机会；它不代表事实置信度。',
    },
  },
]

const ALL_TERMS = [...GLOSSARY_TERMS, ...EXTRA_TERMS]
const CATEGORIES = ['全部', ...new Set(ALL_TERMS.map((item) => item.category))]
const LEVELS = [
  { id: 'beginner', label: '大白话' },
  { id: 'kid5', label: '生活比喻' },
  { id: 'worker', label: '职场用法' },
]

export default function GlossaryPage({ onBack }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('全部')
  const [level, setLevel] = useState('beginner')

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    return ALL_TERMS.filter((item) => {
      if (category !== '全部' && item.category !== category) return false
      if (!normalizedQuery) return true
      const searchable = [item.term, item.oneLiner, ...Object.values(item.audiences)]
        .join(' ')
        .toLocaleLowerCase()
      return searchable.includes(normalizedQuery)
    })
  }, [query, category])

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 space-y-6">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#2C5545]">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          随用随查 · 术语索引
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">AI 专业词搜索库</h1>
        <p className="max-w-3xl text-base leading-relaxed text-[#5E574D]">输入英文缩写、中文概念或你记得的一句话，快速找到解释；还可以切换成生活比喻或职场用法。</p>
      </header>

      <section className="rounded-2xl border border-[#E3DCD0] bg-[#F7F3EB] p-4 sm:p-5 space-y-4" aria-label="术语筛选">
        <label className="relative block">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8C8275]" aria-hidden="true" />
          <span className="sr-only">搜索专业词</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜中英文词，如 Prompt、Token、RAG、幻觉、温度…"
            className="w-full rounded-xl border border-[#DDD5C7] bg-[#FDFBF7] py-4 pl-12 pr-4 text-base text-[#1E1B18] placeholder:text-[#8C8275] focus:border-[#2C5545] focus:outline-none focus:ring-2 focus:ring-[#2C5545]/15"
          />
        </label>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="术语分类筛选">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium cursor-pointer transition-colors ${category === item ? 'bg-[#2C5545] text-[#F7F4EC]' : 'border border-[#E3DCD0] bg-[#FDFBF7] text-[#5E574D] hover:bg-[#EAE3D5]'}`}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium text-[#5E574D]">解释方式</span>
            <div className="inline-flex rounded-lg bg-[#EAE3D5] p-1" role="group" aria-label="解释方式">
              {LEVELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLevel(item.id)}
                  aria-pressed={level === item.id}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium cursor-pointer transition-colors ${level === item.id ? 'bg-[#FDFBF7] text-[#1E1B18] shadow-sm' : 'text-[#625A50] hover:text-[#1E1B18]'}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="ml-auto text-sm text-[#625A50]" aria-live="polite">找到 {filtered.length} 个词条</span>
          </div>
        </div>
      </section>

      {filtered.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <article key={item.id} className="bg-[#FDFBF7] border border-[#E3DCD0] rounded-xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-bold leading-snug text-[#1E1B18]">{item.emoji ? `${item.emoji} ` : ''}{item.term}</h2>
                <span className="shrink-0 rounded-full bg-[#EAE3D5] px-2.5 py-1 text-xs font-medium text-[#5E574D]">{item.category}</span>
              </div>
              <p className="text-sm font-semibold leading-relaxed text-[#2C5545]">{item.oneLiner}</p>
              <div className="border-t border-[#EAE3D5] pt-3">
                <p className="mb-1 text-xs font-semibold tracking-wide text-[#8C8275]">{LEVELS.find((itemLevel) => itemLevel.id === level)?.label}</p>
                <p className="text-sm leading-6 text-[#4A443B]">{item.audiences[level]}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-[#CFC5B5] bg-[#FDFBF7] px-5 py-12 text-center text-[#625A50]">
          没找到匹配的词，试试 Prompt、RAG、Token 或“幻觉”。
        </p>
      )}

      <footer className="border-t border-[#1E1B18]/10 pt-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg bg-[#2C5545] px-5 py-3 text-sm font-semibold text-[#F7F4EC] cursor-pointer hover:bg-[#224336] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          回到办公桌
        </button>
      </footer>
    </div>
  )
}
