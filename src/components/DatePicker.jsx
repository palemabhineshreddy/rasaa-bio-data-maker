// Themed birth-date picker that replaces <input type="date"> (iOS wheel / OS calendar ignored the theme).
// Built for birth dates: year grid → month grid → day grid, so 1996 is three taps away, not 30 years of paging.
// Popover on desktop, bottom sheet on phones. Value stays 'YYYY-MM-DD' like the native input gave.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useTheme, useBuilderTheme } from '../contexts/ThemeContext'
import { useLanguage } from '../contexts/LanguageContext'

const MOBILE = '(max-width: 639px)'
const pad = n => String(n).padStart(2, '0')
const parse = v => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '')
  return m ? { y: +m[1], m: +m[2] - 1, d: +m[3] } : null
}

export default function DatePicker({ name, value, onChange, placeholder = 'Select date', yearLabel = 'Year of birth', clearLabel = 'Clear', ariaLabel }) {
  const T = useBuilderTheme()
  const { theme } = useTheme()
  const { lang } = useLanguage()
  const M = T.globeDropdown
  const locale = `${lang || 'en'}-IN`
  const btnRef = useRef(null)
  const panelRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [pos, setPos] = useState(null)
  const [view, setView] = useState('year')
  const [cursor, setCursor] = useState({ y: 1998, m: 0 })

  const now = new Date()
  const maxYear = now.getFullYear() - 18   // marriage age
  const minYear = now.getFullYear() - 90
  const picked = parse(value)

  const monthNames = useMemo(() => Array.from({ length: 12 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2000, i, 1))), [locale])
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(new Date(2023, 0, 1 + i))), [locale])
  const label = picked
    ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(picked.y, picked.m, picked.d))
    : null

  const place = () => {
    const r = btnRef.current?.getBoundingClientRect()
    if (!r) return
    const h = 380
    const below = window.innerHeight - r.bottom - 12
    const up = below < h && r.top - 12 > below
    const width = 320
    setPos({ left: Math.min(r.left, window.innerWidth - width - 12), width,
      top: up ? undefined : r.bottom + 6, bottom: up ? window.innerHeight - r.top + 6 : undefined })
  }

  const openPicker = () => {
    const isSheet = window.matchMedia(MOBILE).matches
    setSheet(isSheet)
    // Empty: start on the year grid around a typical age. Filled: go straight to that month.
    setCursor(picked ? { y: picked.y, m: picked.m } : { y: now.getFullYear() - 27, m: 0 })
    setView(picked ? 'day' : 'year')
    if (!isSheet) place()
    setOpen(true)
  }
  const close = (refocus = true) => { setOpen(false); if (refocus) btnRef.current?.focus() }
  const choose = (d) => { onChange(`${cursor.y}-${pad(cursor.m + 1)}-${pad(d)}`); close() }

  useEffect(() => {
    if (!open || sheet) return
    const onMove = () => place()
    window.addEventListener('resize', onMove)
    window.addEventListener('scroll', onMove, true)
    return () => { window.removeEventListener('resize', onMove); window.removeEventListener('scroll', onMove, true) }
  }, [open, sheet])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (btnRef.current?.contains(e.target) || panelRef.current?.closest('[data-select-menu]')?.contains(e.target)) return
      close(false)
    }
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); close() } }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    if (sheet) document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, sheet])

  // Year grid opens scrolled to the selected/typical year; focus lands on it for keyboard users
  useLayoutEffect(() => {
    if (!open) return
    const target = panelRef.current?.querySelector('[data-current="true"]') || panelRef.current?.querySelector('button')
    if (view === 'year') target?.scrollIntoView({ block: 'center' })
    target?.focus({ preventScroll: true })
  }, [open, view])

  const shiftMonth = (delta) => setCursor(c => {
    const d = new Date(c.y, c.m + delta, 1)
    return { y: Math.min(maxYear, Math.max(minYear, d.getFullYear())), m: d.getMonth() }
  })

  const cell = (active, extra = {}) => ({
    border: 'none', cursor: 'pointer', borderRadius: 10, fontFamily: 'inherit',
    fontSize: sheet ? 16 : 14, padding: sheet ? '12px 0' : '9px 0',
    background: active ? T.stepActiveBg : 'transparent',
    color: active ? T.stepActiveText : M.text, fontWeight: active ? 600 : 400,
    ...extra,
  })
  const hover = {
    onPointerEnter: e => { if (e.pointerType === 'mouse' && e.currentTarget.dataset.current !== 'true') e.currentTarget.style.background = M.hoverBg },
    onPointerLeave: e => { if (e.currentTarget.dataset.current !== 'true') e.currentTarget.style.background = 'transparent' },
  }
  const headBtn = {
    border: 'none', background: 'transparent', cursor: 'pointer', color: M.text, fontFamily: 'inherit',
    display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8,
  }

  const years = []
  for (let y = maxYear; y >= minYear; y--) years.push(y)

  let body
  if (view === 'year') {
    body = (
      <>
        <div style={{ padding: '4px 8px 8px', fontSize: 13, fontWeight: 600, color: M.textMuted }}>{yearLabel}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4,
          overflowY: 'auto', maxHeight: sheet ? '50vh' : 280, padding: '0 2px', overscrollBehavior: 'contain' }}>
          {years.map(y => {
            const cur = y === cursor.y
            return (
              <button key={y} type="button" data-current={cur} {...hover}
                onClick={() => { setCursor(c => ({ ...c, y })); setView('month') }}
                style={cell(cur)}>{y}</button>
            )
          })}
        </div>
      </>
    )
  } else if (view === 'month') {
    body = (
      <>
        <div style={{ display: 'flex', alignItems: 'center', padding: '0 4px 8px' }}>
          <button type="button" onClick={() => setView('year')}
            style={{ ...headBtn, fontSize: 15, fontWeight: 700, padding: '6px 8px', gap: 4 }}>
            {cursor.y} <ChevronRight style={{ width: 14, height: 14, transform: 'rotate(90deg)', color: M.textMuted }} />
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {monthNames.map((n, i) => {
            const cur = picked ? picked.y === cursor.y && picked.m === i : false
            return (
              <button key={n} type="button" data-current={cur} {...hover}
                onClick={() => { setCursor(c => ({ ...c, m: i })); setView('day') }}
                style={cell(cur, { padding: sheet ? '16px 0' : '13px 0' })}>{n}</button>
            )
          })}
        </div>
      </>
    )
  } else {
    const first = new Date(cursor.y, cursor.m, 1).getDay()
    const days = new Date(cursor.y, cursor.m + 1, 0).getDate()
    const blanks = Array.from({ length: first })
    const isFuture = d => new Date(cursor.y, cursor.m, d) > now
    body = (
      <>
        <div style={{ display: 'flex', alignItems: 'center', padding: '0 2px 6px' }}>
          <button type="button" onClick={() => setView('month')}
            style={{ ...headBtn, fontSize: 15, fontWeight: 700, padding: '6px 8px', gap: 4 }}>
            {monthNames[cursor.m]} {cursor.y}
            <ChevronRight style={{ width: 14, height: 14, transform: 'rotate(90deg)', color: M.textMuted }} />
          </button>
          <div style={{ flex: 1 }} />
          <button type="button" aria-label="Previous month" onClick={() => shiftMonth(-1)} style={{ ...headBtn, width: 34, height: 34 }}>
            <ChevronLeft style={{ width: 18, height: 18 }} />
          </button>
          <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)} style={{ ...headBtn, width: 34, height: 34 }}>
            <ChevronRight style={{ width: 18, height: 18 }} />
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
          {weekdays.map((w, i) => (
            <div key={i} style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, color: M.textMuted, padding: '4px 0' }}>{w}</div>
          ))}
          {blanks.map((_, i) => <div key={`b${i}`} />)}
          {Array.from({ length: days }, (_, i) => i + 1).map(d => {
            const cur = picked ? picked.y === cursor.y && picked.m === cursor.m && picked.d === d : false
            const off = isFuture(d)
            return (
              <button key={d} type="button" data-current={cur} disabled={off} {...hover}
                onClick={() => choose(d)}
                style={cell(cur, { opacity: off ? 0.3 : 1, cursor: off ? 'default' : 'pointer' })}>{d}</button>
            )
          })}
        </div>
      </>
    )
  }

  const footer = value && (
    <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8 }}>
      <button type="button" onClick={() => { onChange(''); close() }}
        style={{ ...headBtn, fontSize: 13, padding: '6px 10px', color: M.textMuted }}>{clearLabel}</button>
    </div>
  )

  const panel = (
    <div ref={panelRef} role="dialog" aria-label={ariaLabel} style={{ padding: 10 }}>
      {body}
      {footer}
    </div>
  )

  const popup = open && createPortal(
    sheet ? (
      <div data-select-menu data-theme={theme}
        style={{ position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 1000,
          background: 'rgba(20,10,8,0.45)', display: 'flex', alignItems: 'flex-end' }}
        onClick={e => { if (e.target === e.currentTarget) close() }}>
        <div style={{ width: '100%', background: M.bg, borderTop: `1px solid ${M.border}`, borderRadius: '20px 20px 0 0',
          boxShadow: M.shadow, padding: '0 8px calc(8px + env(safe-area-inset-bottom))', animation: 'selectSheetIn 0.22s ease-out' }}>
          <div style={{ width: 40, height: 4, borderRadius: 4, background: M.border, margin: '10px auto 2px' }} />
          {ariaLabel && <div style={{ padding: '6px 12px 0', fontSize: 13, fontWeight: 600, color: M.textMuted }}>{ariaLabel}</div>}
          {panel}
        </div>
      </div>
    ) : pos && (
      <div data-select-menu data-theme={theme}
        style={{ position: 'fixed', zIndex: 1000, left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom,
          background: M.bg, border: `1px solid ${M.border}`, borderRadius: 14, boxShadow: M.shadow,
          animation: 'selectPopIn 0.14s ease-out' }}>
        {panel}
      </div>
    ),
    document.body,
  )

  return (
    <>
      <button ref={btnRef} type="button" name={name} className="form-select"
        aria-haspopup="dialog" aria-expanded={open} aria-label={ariaLabel && label ? `${ariaLabel}: ${label}` : ariaLabel}
        onClick={() => (open ? close() : openPicker())}
        onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); openPicker() } }}
        style={{ display: 'flex', alignItems: 'center', gap: 8, textAlign: 'left', cursor: 'pointer' }}>
        <span style={{ flex: 1, minWidth: 0, color: label ? undefined : T.textFaint }}>{label || placeholder}</span>
        <CalendarDays style={{ width: 17, height: 17, flexShrink: 0, color: T.textFaint }} />
      </button>
      {popup}
    </>
  )
}
