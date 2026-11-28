import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CLIPS, MOVES } from './data/clips'

const LS_KEY = 'framevault.storyboard.v1'

/* ---------- helpers ---------- */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { /* ignore */ }
    ta.remove()
    return ok
  }
}

function download(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function useStoryboard() {
  const [ids, setIds] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem(LS_KEY))
      return Array.isArray(v) ? v.filter((id) => CLIPS.some((c) => c.id === id)) : []
    } catch { return [] }
  })
  useEffect(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(ids)) } catch { /* ignore */ }
  }, [ids])
  const toggle = useCallback(
    (id) => setIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])), [])
  const move = useCallback((i, d) => setIds((p) => {
    const j = i + d
    if (j < 0 || j >= p.length) return p
    const n = [...p];[n[i], n[j]] = [n[j], n[i]]
    return n
  }), [])
  const clear = useCallback(() => setIds([]), [])
  return { ids, toggle, move, clear }
}

const byId = (id) => CLIPS.find((c) => c.id === id)

function exportJSON(ids) {
  const data = ids.map((id, i) => {
    const c = byId(id)
    return {
      order: i + 1, id: c.id, title: c.title, camera_move: c.move,
      duration_s: c.duration, anchor_prompt: c.anchorPrompt,
      motion_prompt: c.motionPrompt, anchor_file: c.anchor, video_file: c.video,
    }
  })
  download('framevault-storyboard.json', JSON.stringify(data, null, 2), 'application/json')
}

function exportMD(ids) {
  const body = ids.map((id, i) => {
    const c = byId(id)
    return `## ${i + 1}. ${c.title}\n\n- **Camera move:** ${c.move}\n- **Duration:** ${c.duration}s\n- **Anchor:** \`${c.anchor}\`\n- **Clip:** \`${c.video}\`\n\n**Anchor prompt**\n\n> ${c.anchorPrompt}\n\n**Motion prompt**\n\n> ${c.motionPrompt}\n`
  }).join('\n')
  download('framevault-storyboard.md', `# FrameVault Storyboard\n\n${body}`, 'text/markdown')
}

/* ---------- small components ---------- */
function CopyButton({ text, label = 'Copy Prompt', className = '' }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async (e) => {
        e.stopPropagation()
        if (await copyText(text)) {
          setDone(true)
          setTimeout(() => setDone(false), 1400)
        }
      }}
      className={`rounded-md border border-[#1b2233] bg-[#0d111b] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#7c9cff] hover:text-white ${className}`}
    >
      {done ? 'Copied ✓' : label}
    </button>
  )
}

/** Video with poster fallback to the anchor image if the clip fails to load. */
function Motion({ clip, playing, loop = true, controls = false, autoPlay = false, onEnded, className = '' }) {
  const ref = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v || autoPlay) return
    if (playing) v.play().catch(() => {})
    else { v.pause(); v.currentTime = 0 }
  }, [playing, autoPlay])

  if (failed) {
    return <img src={clip.anchor} alt={clip.title} className={className} />
  }
  return (
    <video
      ref={ref}
      src={clip.video}
      poster={clip.anchor}
      muted
      playsInline
      loop={loop}
      controls={controls}
      autoPlay={autoPlay}
      preload={autoPlay ? 'auto' : 'metadata'}
      onEnded={onEnded}
      onError={() => setFailed(true)}
      className={className}
    />
  )
}

function Hero({ onOpen, inBoard, onToggle }) {
  const [i, setI] = useState(0)
  const clip = CLIPS[i]
  return (
    <section className="relative isolate overflow-hidden rounded-2xl border border-[#1b2233] bg-[#0d111b]">
      <Motion
        key={clip.id}
        clip={clip}
        autoPlay
        loop={false}
        onEnded={() => setI((n) => (n + 1) % CLIPS.length)}
        className="h-[52vh] min-h-[320px] w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#07090F] via-[#07090F]/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-6 md:p-10">
        <span className="w-fit rounded-full border border-[#7c9cff]/40 bg-[#7c9cff]/10 px-3 py-1 text-xs font-medium text-[#a9bcff]">
          {clip.move}
        </span>
        <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">{clip.title}</h1>
        <p className="max-w-2xl text-sm text-slate-300 md:text-base">{clip.motionPrompt}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onOpen(clip)}
            className="rounded-md bg-[#7c9cff] px-4 py-2 text-sm font-semibold text-[#07090F] hover:bg-[#9db5ff]"
          >
            Anchor vs Motion
          </button>
          <CopyButton text={clip.motionPrompt} className="py-2 text-sm" />
          <button
            onClick={() => onToggle(clip.id)}
            className="rounded-md border border-[#1b2233] bg-[#0d111b] px-3 py-2 text-sm hover:border-[#7c9cff]"
          >
            {inBoard(clip.id) ? '✓ In storyboard' : '+ Storyboard'}
          </button>
          <div className="ml-auto flex gap-1.5">
            {CLIPS.map((c, n) => (
              <button
                key={c.id}
                aria-label={`Show ${c.title}`}
                onClick={() => setI(n)}
                className={`h-1.5 rounded-full transition-all ${n === i ? 'w-8 bg-[#7c9cff]' : 'w-3 bg-slate-600 hover:bg-slate-400'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function ClipCard({ clip, onOpen, inBoard, onToggle }) {
  const [hover, setHover] = useState(false)
  return (
    <article
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      className="group overflow-hidden rounded-xl border border-[#1b2233] bg-[#0d111b] transition hover:border-[#7c9cff]/60"
    >
      <button
        type="button"
        onClick={() => onOpen(clip)}
        className="relative block aspect-video w-full overflow-hidden bg-black"
      >
        <Motion clip={clip} playing={hover} className="h-full w-full object-cover" />
        <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-[#a9bcff] backdrop-blur">
          {clip.move}
        </span>
        {!hover && (
          <span className="absolute bottom-2 right-2 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-slate-300">
            ▶ hover
          </span>
        )}
      </button>
      <div className="space-y-3 p-4">
        <div>
          <h3 className="font-medium">{clip.title}</h3>
          <p className="mt-1 line-clamp-2 text-xs text-slate-400">{clip.motionPrompt}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {clip.tags.map((t) => (
            <span key={t} className="rounded bg-[#131a29] px-1.5 py-0.5 text-[10px] text-slate-400">#{t}</span>
          ))}
        </div>
        <div className="flex gap-2">
          <CopyButton text={clip.motionPrompt} />
          <button
            onClick={() => onToggle(clip.id)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
              inBoard(clip.id)
                ? 'border-[#7c9cff] bg-[#7c9cff]/15 text-[#a9bcff]'
                : 'border-[#1b2233] bg-[#0d111b] text-slate-200 hover:border-[#7c9cff]'
            }`}
          >
            {inBoard(clip.id) ? '✓ Added' : '+ Storyboard'}
          </button>
        </div>
      </div>
    </article>
  )
}

function Modal({ clip, onClose, inBoard, onToggle }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-2xl border border-[#1b2233] bg-[#07090F] p-5 md:p-6"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-medium text-[#a9bcff]">{clip.move} · {clip.duration}s</span>
            <h2 className="text-xl font-semibold md:text-2xl">{clip.title}</h2>
          </div>
          <button onClick={onClose} className="rounded-md border border-[#1b2233] px-3 py-1.5 text-sm hover:border-[#7c9cff]">
            Close ✕
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <figure className="space-y-2">
            <figcaption className="text-xs font-semibold uppercase tracking-wider text-slate-400">Anchor (still)</figcaption>
            <img src={clip.anchor} alt={`${clip.title} anchor`} className="aspect-video w-full rounded-lg border border-[#1b2233] object-cover" />
            <p className="text-xs text-slate-400">{clip.anchorPrompt}</p>
            <CopyButton text={clip.anchorPrompt} label="Copy Anchor Prompt" />
          </figure>
          <figure className="space-y-2">
            <figcaption className="text-xs font-semibold uppercase tracking-wider text-[#a9bcff]">Motion ({clip.move})</figcaption>
            <Motion clip={clip} autoPlay controls className="aspect-video w-full rounded-lg border border-[#1b2233] bg-black object-cover" />
            <p className="text-xs text-slate-400">{clip.motionPrompt}</p>
            <div className="flex gap-2">
              <CopyButton text={clip.motionPrompt} label="Copy Motion Prompt" />
              <button
                onClick={() => onToggle(clip.id)}
                className="rounded-md border border-[#1b2233] bg-[#0d111b] px-3 py-1.5 text-xs font-medium hover:border-[#7c9cff]"
              >
                {inBoard(clip.id) ? '✓ In storyboard' : '+ Storyboard'}
              </button>
            </div>
          </figure>
        </div>
      </div>
    </div>
  )
}

function Drawer({ open, onClose, board }) {
  const { ids, toggle, move, clear } = board
  return (
    <>
      {open && <div onClick={onClose} className="fixed inset-0 z-40 bg-black/60" />}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#1b2233] bg-[#0a0e17] transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="flex items-center justify-between border-b border-[#1b2233] p-4">
          <h2 className="font-semibold">Storyboard <span className="text-slate-500">({ids.length})</span></h2>
          <button onClick={onClose} className="rounded-md border border-[#1b2233] px-2.5 py-1 text-sm hover:border-[#7c9cff]">✕</button>
        </header>

        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {ids.length === 0 && (
            <p className="mt-10 text-center text-sm text-slate-500">
              Empty. Add clips with “+ Storyboard”.
            </p>
          )}
          {ids.map((id, i) => {
            const c = byId(id)
            return (
              <div key={id} className="flex items-center gap-3 rounded-lg border border-[#1b2233] bg-[#0d111b] p-2">
                <span className="w-5 text-center text-xs text-slate-500">{i + 1}</span>
                <img src={c.anchor} alt="" className="h-12 w-20 rounded object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{c.title}</p>
                  <p className="text-xs text-[#a9bcff]">{c.move}</p>
                </div>
                <div className="flex flex-col">
                  <button disabled={i === 0} onClick={() => move(i, -1)} className="px-1.5 text-xs text-slate-400 hover:text-white disabled:opacity-20">▲</button>
                  <button disabled={i === ids.length - 1} onClick={() => move(i, 1)} className="px-1.5 text-xs text-slate-400 hover:text-white disabled:opacity-20">▼</button>
                </div>
                <button onClick={() => toggle(id)} className="px-1.5 text-slate-500 hover:text-red-400" aria-label="Remove">✕</button>
              </div>
            )
          })}
        </div>

        <footer className="space-y-2 border-t border-[#1b2233] p-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              disabled={!ids.length}
              onClick={() => exportJSON(ids)}
              className="rounded-md bg-[#7c9cff] py-2 text-sm font-semibold text-[#07090F] hover:bg-[#9db5ff] disabled:opacity-30"
            >
              Export JSON
            </button>
            <button
              disabled={!ids.length}
              onClick={() => exportMD(ids)}
              className="rounded-md border border-[#7c9cff] py-2 text-sm font-semibold text-[#a9bcff] hover:bg-[#7c9cff]/10 disabled:opacity-30"
            >
              Export Markdown
            </button>
          </div>
          <button
            disabled={!ids.length}
            onClick={clear}
            className="w-full rounded-md border border-[#1b2233] py-2 text-xs text-slate-400 hover:text-red-400 disabled:opacity-30"
          >
            Clear storyboard
          </button>
        </footer>
      </aside>
    </>
  )
}

/* ---------- app ---------- */
export default function App() {
  const [move, setMove] = useState('All')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(null)
  const [drawer, setDrawer] = useState(false)
  const board = useStoryboard()
  const inBoard = useCallback((id) => board.ids.includes(id), [board.ids])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (active) setActive(null)
      else setDrawer(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return CLIPS.filter((c) => {
      if (move !== 'All' && c.move !== move) return false
      if (!q) return true
      return [c.title, c.move, c.motionPrompt, c.anchorPrompt, ...c.tags]
        .join(' ').toLowerCase().includes(q)
    })
  }, [move, query])

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 pb-20 pt-6 md:px-8">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-[#7c9cff] text-sm font-bold text-[#07090F]">F</div>
          <span className="text-lg font-semibold tracking-tight">FrameVault</span>
        </div>
        <button
          onClick={() => setDrawer(true)}
          className="rounded-md border border-[#1b2233] bg-[#0d111b] px-4 py-2 text-sm hover:border-[#7c9cff]"
        >
          Storyboard
          <span className="ml-2 rounded-full bg-[#7c9cff] px-2 py-0.5 text-xs font-semibold text-[#07090F]">
            {board.ids.length}
          </span>
        </button>
      </header>

      <Hero onOpen={setActive} inBoard={inBoard} onToggle={board.toggle} />

      <section className="mt-10">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {['All', ...MOVES].map((m) => (
              <button
                key={m}
                onClick={() => setMove(m)}
                className={`rounded-full border px-4 py-1.5 text-sm transition ${
                  move === m
                    ? 'border-[#7c9cff] bg-[#7c9cff] font-semibold text-[#07090F]'
                    : 'border-[#1b2233] bg-[#0d111b] text-slate-300 hover:border-[#7c9cff]/60'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts, tags, moves…"
            className="w-full rounded-md border border-[#1b2233] bg-[#0d111b] px-3.5 py-2 text-sm outline-none placeholder:text-slate-500 focus:border-[#7c9cff] md:w-80"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="py-16 text-center text-slate-500">No clips match.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <ClipCard key={c.id} clip={c} onOpen={setActive} inBoard={inBoard} onToggle={board.toggle} />
            ))}
          </div>
        )}
      </section>

      {active && <Modal clip={active} onClose={() => setActive(null)} inBoard={inBoard} onToggle={board.toggle} />}
      <Drawer open={drawer} onClose={() => setDrawer(false)} board={board} />
    </div>
  )
}