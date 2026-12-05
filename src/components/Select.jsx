// Themed dropdown that replaces the native <select>, whose picker (the iOS wheel, the grey OS list)
// ignored the builder's look. Desktop: a popover under the button. Phones: a bottom sheet with big rows.
// The button keeps name="…" and the form-select class, so jump-to-field and Enter-to-next still find it.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Check, Search } from 'lucide-react'
import { useTheme, useBuilderTheme } from '../contexts/ThemeContext'

const MOBILE = '(max-width: 639px)'

export default function Select({
  name, value, options, onChange, placeholder = 'Select',
  searchable = false, searchPlaceholder = 'Search', icon: Icon,
  className = '', style, ariaLabel,
}) {
  const T = useBuilderTheme()
  const { theme } = useTheme()
  const M = T.globeDropdown
  const btnRef = useRef(null)
  const listRef = useRef(null)
  const searchRef = useRef(null)
  const typed = useRef({ text: '', at: 0 })
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(-1)
  const [pos, setPos] = useState(null)
  const [sheet, setSheet] = useState(false)

  const selected = options.find(o => o.value === value)
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? options.filter(o => o.label.toLowerCase().includes(q)) : options
  }, [options, query])

  const place = () => {
    const r = btnRef.current?.getBoundingClientRect()
    if (!r) return
    const below = window.innerHeight - r.bottom - 12
    const above = r.top - 12
    const needed = Math.min(320, options.length * 40 + 16 + (searchable ? 52 : 0))
    const up = below < needed && above > below
    setPos({ left: r.left, width: Math.max(r.width, 220), up,
      top: up ? undefined : r.bottom + 6, bottom: up ? window.innerHeight - r.top + 6 : undefined,
      maxHeight: Math.min(320, Math.max(160, up ? above : below)) })
  }

  const openMenu = () => {
    const isSheet = window.matchMedia(MOBILE).matches
    setSheet(isSheet)
    setQuery('')
    setActive(Math.max(0, options.findIndex(o => o.value === value)))
    if (!isSheet) place()
    setOpen(true)
  }
  const close = (refocus = true) => {
    setOpen(false)
    if (refocus) btnRef.current?.focus()
  }
  const choose = (o) => {
    close()
    if (o.value !== value) onChange(o.value)
  }

  // Keep the popover attached to its button while the page scrolls or resizes
  useEffect(() => {
    if (!open || sheet) return
    const onMove = () => place()
    window.addEventListener('resize', onMove)
    window.addEventListener('scroll', onMove, true)
    return () => { window.removeEventListener('resize', onMove); window.removeEventListener('scroll', onMove, true) }
  }, [open, sheet])

  // Close on a click outside; lock page scroll behind the sheet
  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (btnRef.current?.contains(e.target) || listRef.current?.closest('[data-select-menu]')?.contains(e.target)) return
      close(false)
    }
    document.addEventListener('pointerdown', onDown)
    const prevOverflow = document.body.style.overflow
    if (sheet) document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('pointerdown', onDown); document.body.style.overflow = prevOverflow }
  }, [open, sheet])

  useLayoutEffect(() => {
    if (!open) return
    if (searchable && !sheet) searchRef.current?.focus()
    else listRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open || active < 0) return
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const onListKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => Math.min(shown.length - 1, i + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => Math.max(0, i - 1)) }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0) }
    else if (e.key === 'End') { e.preventDefault(); setActive(shown.length - 1) }
    else if (e.key === 'Enter' || (e.key === ' ' && !searchable)) { e.preventDefault(); if (shown[active]) choose(shown[active]) }
    else if (e.key === 'Escape') { e.preventDefault(); close() }
    else if (e.key === 'Tab') close(false)
    else if (!searchable && e.key.length === 1) {
      // type-ahead: jump to the first option starting with the typed letters
      const now = Date.now()
      typed.current.text = (now - typed.current.at > 700 ? '' : typed.current.text) + e.key.toLowerCase()
      typed.current.at = now
      const i = shown.findIndex(o => o.label.toLowerCase().startsWith(typed.current.text))
      if (i >= 0) setActive(i)
    }
  }

  const onButtonKey = (e) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openMenu() }
  }

  const listId = `${name || 'select'}-list`
  const optionRows = shown.map((o, i) => {
    const isSel = o.value === value
    return (
      <div key={o.value} role="option" aria-selected={isSel} data-index={i}
        id={`${listId}-${i}`}
        onPointerMove={() => setActive(i)}
        onClick={() => choose(o)}
        style={{
          display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
          padding: sheet ? '14px 18px' : '9px 12px', borderRadius: 10,
          fontSize: sheet ? 16 : 14, lineHeight: 1.35,
          color: isSel ? M.selectedText : M.text, fontWeight: isSel ? 600 : 400,
          background: i === active ? M.hoverBg : isSel ? M.selectedBg : 'transparent',
        }}>
        <span style={{ flex: 1, minWidth: 0 }}>{o.label}</span>
        {isSel && <Check style={{ width: 16, height: 16, flexShrink: 0, color: M.selectedText }} />}
      </div>
    )
  })

  const list = (
    <div ref={listRef} role="listbox" id={listId} tabIndex={-1} aria-label={ariaLabel}
      aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
      onKeyDown={onListKey}
      style={{ overflowY: 'auto', outline: 'none', padding: 6, overscrollBehavior: 'contain', flex: 1, minHeight: 0 }}>
      {optionRows.length ? optionRows : (
        <div style={{ padding: '12px', fontSize: 14, color: M.textMuted }}>No match</div>
      )}
    </div>
  )

  const search = searchable && (
    <div style={{ position: 'relative', padding: '8px 8px 2px' }}>
      <Search style={{ position: 'absolute', left: 20, top: '50%', marginTop: 3, transform: 'translateY(-50%)',
        width: 14, height: 14, color: M.textMuted, pointerEvents: 'none' }} />
      <input ref={searchRef} value={query} placeholder={searchPlaceholder}
        aria-controls={listId} aria-label={searchPlaceholder}
        onChange={e => { setQuery(e.target.value); setActive(0) }}
        onKeyDown={onListKey}
        style={{ width: '100%', padding: '9px 12px 9px 34px', borderRadius: 10, fontSize: sheet ? 16 : 14,
          border: `1px solid ${M.border}`, background: T.pageBg, color: T.text, outline: 'none' }} />
    </div>
  )

  const menu = open && createPortal(
    sheet ? (
      <div data-select-menu data-theme={theme}
        style={{ position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 1000,
          background: 'rgba(20,10,8,0.45)', display: 'flex', alignItems: 'flex-end' }}
        onClick={e => { if (e.target === e.currentTarget) close() }}>
        <div style={{ width: '100%', maxHeight: '75vh', display: 'flex', flexDirection: 'column',
          background: M.bg, borderTop: `1px solid ${M.border}`, borderRadius: '20px 20px 0 0',
          boxShadow: M.shadow, paddingBottom: 'env(safe-area-inset-bottom)', animation: 'selectSheetIn 0.22s ease-out' }}>
          <div style={{ width: 40, height: 4, borderRadius: 4, background: M.border, margin: '10px auto 2px' }} />
          {ariaLabel && <div style={{ padding: '6px 18px 4px', fontSize: 13, fontWeight: 600, color: M.textMuted }}>{ariaLabel}</div>}
          {search}
          {list}
        </div>
      </div>
    ) : pos && (
      <div data-select-menu data-theme={theme}
        style={{ position: 'fixed', zIndex: 1000, left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom,
          maxHeight: pos.maxHeight, display: 'flex', flexDirection: 'column',
          background: M.bg, border: `1px solid ${M.border}`, borderRadius: 14, boxShadow: M.shadow,
          animation: 'selectPopIn 0.14s ease-out' }}>
        {search}
        {list}
      </div>
    ),
    document.body,
  )

  return (
    <>
      <button ref={btnRef} type="button" name={name}
        className={`form-select ${className}`}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onButtonKey}
        style={{ display: 'flex', alignItems: 'center', gap: 8, textAlign: 'left', cursor: 'pointer', ...style }}>
        {Icon && <Icon style={{ width: 14, height: 14, flexShrink: 0, color: T.textFaint }} />}
        <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          color: selected && selected.value !== '' ? undefined : T.textFaint }}>
          {selected && selected.value !== '' ? selected.label : placeholder}
        </span>
        <ChevronDown style={{ width: 16, height: 16, flexShrink: 0, color: T.textFaint,
          transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'none' }} />
      </button>
      {menu}
    </>
  )
}
