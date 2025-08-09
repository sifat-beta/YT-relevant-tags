
'use client'
import { useMemo, useState } from 'react'
import { generateTags } from '@/lib/generateTags'

export default function Page() {
  const [title, setTitle] = useState('')
  const [count, setCount] = useState(18)
  const [hl, setHl] = useState('en')
  const [gl, setGl] = useState('US')
  const [loading, setLoading] = useState(false)
  const [tags, setTags] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  const csv = useMemo(() => tags.join(', '), [tags])

  async function handleGenerate(e?: React.FormEvent) {
    e?.preventDefault()
    setError(null); setLoading(true); setTags([])
    try { setTags(await generateTags({ title, count, hl, gl })) }
    catch (e:any) { setError(e?.message || 'Something went wrong') }
    finally { setLoading(false) }
  }

  function copy(){ if(tags.length) navigator.clipboard.writeText(csv) }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <main className="relative mx-auto max-w-5xl px-6 py-12">
        <header className="mb-10 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tight md:text-5xl">
              <span className="bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-rose-600 bg-clip-text text-transparent">YouTube Tag Genie</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Enter a video title. Get <span className="font-semibold">high-demand</span>,<span className="font-semibold"> relatable</span> tags — comma-separated.
            </p>
          </div>
          <a href="#footer" className="hidden rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-xs font-medium shadow-sm backdrop-blur hover:bg-white dark:border-slate-800 dark:bg-slate-900/60 md:inline-block">Powered by Foxside</a>
        </header>

        <form onSubmit={handleGenerate} className="relative rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-xl backdrop-blur-lg dark:border-slate-800/70 dark:bg-slate-900/60">
          <label className="block">
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">Video Title</span>
            <div className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-300 bg-white/90 px-4 py-3 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900">
              <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. iPhone 16 Pro Max vs Galaxy S25 Ultra camera test" className="w-full bg-transparent text-base outline-none placeholder:text-slate-400" />
            </div>
          </label>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="block">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">How many tags?</span>
              <input type="number" min={5} max={40} value={count} onChange={e=>setCount(Math.max(5, Math.min(40, Number(e.target.value)||18)))} className="mt-2 w-full rounded-2xl border border-slate-300 bg-white/90 px-4 py-2 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900" />
            </label>
            <label className="block">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">Language (hl)</span>
              <input value={hl} onChange={e=>setHl(e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 bg-white/90 px-4 py-2 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900" />
            </label>
            <label className="block">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">Region (gl)</span>
              <input value={gl} onChange={e=>setGl(e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 bg-white/90 px-4 py-2 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900" />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="submit" disabled={!title||loading} className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-5 py-2.5 text-white shadow-lg transition hover:brightness-110 disabled:opacity-50">
              {loading ? 'Generating…' : 'Generate tags'}
            </button>
            <button type="button" onClick={copy} disabled={!tags.length} className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white/70 px-5 py-2.5 text-slate-700 shadow-sm transition hover:bg-white disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-900">Copy comma-separated</button>
          </div>

          {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}

          {tags.length>0 && (
            <div className="mt-6 rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-inner dark:border-slate-800/70 dark:bg-slate-900/50">
              <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Tags</div>
              <div className="flex flex-wrap gap-2">
                {tags.map((t,i)=>(<span key={i} className="group rounded-full bg-slate-100/90 px-3 py-1 text-sm text-slate-800 shadow-sm transition hover:shadow-md dark:bg-slate-800/80 dark:text-slate-100" title={t}>{t}</span>))}
              </div>
              <textarea readOnly value={csv} className="mt-4 w-full rounded-xl border border-slate-300 bg-white/80 p-3 text-sm dark:border-slate-700 dark:bg-slate-900" rows={3} />
            </div>
          )}
        </form>

        <footer id="footer" className="mt-10 flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
          <p className="text-xs text-slate-500">Pro tip: set <code>YT_API_KEY</code> to mine recent video tags in your region for extra relevance.</p>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Powered by <span className="tracking-wide">Foxside</span></p>
        </footer>
      </main>
    </div>
  )
}
