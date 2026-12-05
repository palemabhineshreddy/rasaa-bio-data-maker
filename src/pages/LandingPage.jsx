import { useState, useRef, useLayoutEffect, useEffect, useCallback } from 'react'
import { FormatLinks } from '../components/SeoContent'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Shield, Download, ChevronRight, ChevronLeft, Heart, Lock, Zap, X, Globe, Sun, Menu, LayoutTemplate, BookOpen } from 'lucide-react'
import BioTemplate from '../components/BioTemplate'
import LazyMount from '../components/LazyMount'
import LanguageSwitcher from '../components/LanguageSwitcher'
import { useLanguage } from '../contexts/LanguageContext'
import { useTheme } from '../contexts/ThemeContext'
import LivePreview, { SAMPLE_BY_TEMPLATE } from '../components/LivePreview'
import TemplateThumb from '../components/TemplateThumb'


const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.65, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }
  })
}

const STYLES = [
  { id: 'lotus',      live: true,  name: 'Lotus',     symbol: '✦', gradient: 'linear-gradient(135deg, #6B0F1A, #C9A035)', desc: 'Gold & maroon · Timeless classic'       },
  { id: 'artDeco',    live: true,  name: 'Art Deco',   symbol: '◇', gradient: 'linear-gradient(135deg, #1B2A4A, #BFA060)', desc: 'Navy & gold · Geometric precision'      },
  { id: 'floralVine', live: true,  name: 'Floral',     symbol: '✿', gradient: 'linear-gradient(135deg, #2A4A1C, #C8A020)', desc: 'Forest green · Botanical charm'         },
  { id: 'peacock',    live: true,  name: 'Peacock',    symbol: '☯', gradient: 'linear-gradient(135deg, #0D4A5E, #F0B840)', desc: 'Teal & bright gold · Royal elegance'   },
  { id: 'mandala',    live: true,  name: 'Mandala',    symbol: '◉', gradient: 'linear-gradient(135deg, #7A1A10, #E07830)', desc: 'Rust & orange · Festive warmth'         },
  { id: 'celestial',  live: true,  name: 'Celestial',  symbol: '★', gradient: 'linear-gradient(135deg, #1E0850, #A888E0)', desc: 'Indigo & lavender · Mystical beauty'   },
  { id: 'bridal',     live: true,  name: 'Bridal',     symbol: '❋', gradient: 'linear-gradient(135deg, #720A20, #D4BC90)', desc: 'Crimson & pearl · Ornate opulence'     },
  { id: 'minimal',    live: true,  name: 'Minimal',    symbol: '○', gradient: 'linear-gradient(135deg, #4A4540, #9B8B7A)', desc: 'Warm slate · Understated elegance'      },
  { id: 'royal',      live: true,  name: 'Royal',      symbol: '♛', gradient: 'linear-gradient(135deg, #1A0A3A, #D4A820)', desc: 'Deep indigo · Jewelled frame · Grand'   },
  { id: 'modern',     live: true,  name: 'Modern',     symbol: '◈', gradient: 'linear-gradient(135deg, #0D3D30, #00B894)', desc: 'Teal & cyan · Bold contemporary feel'   },
  { id: 'amethyst',   live: true,  name: 'Amethyst',   symbol: '◆', gradient: 'linear-gradient(135deg, #4A0A78, #C070E8)', desc: 'Deep violet · Diamond lattice · Rich'  },
  { id: 'ember',      live: true,  name: 'Ember',      symbol: '◐', gradient: 'linear-gradient(135deg, #7A2C08, #F07030)', desc: 'Burnt sienna · Arc fan · Vibrant'      },
  { id: 'rose',       live: true,  name: 'Rose',       symbol: '❀', gradient: 'linear-gradient(135deg, #7A1040, #E898A0)', desc: 'Deep rose · Petal corners · Romantic'  },
  { id: 'midnight',   live: true,  name: 'Midnight',   symbol: '⊡', gradient: 'linear-gradient(135deg, #080818, #4880E0)', desc: 'Near-black · Circuit corners · Modern' },
  { id: 'noir',       live: true,  name: 'Noir',       symbol: '◾', gradient: 'linear-gradient(135deg, #0c0c0c, #e8a820)', desc: 'Jet black · Amber accents · Dark luxury'      },
  { id: 'aurora',     live: true,  name: 'Aurora',     symbol: '✦', gradient: 'linear-gradient(135deg, #1a0040, #002840)', desc: 'Deep gradient · Glowing cyan · Cosmic feel'    },
  { id: 'editorial',  live: true,  name: 'Editorial',  symbol: '▮', gradient: 'linear-gradient(135deg, #0f172a, #e5193c)', desc: 'Navy & red · Magazine bold · High contrast'    },
  { id: 'bloom',      live: true,  name: 'Bloom',      symbol: '◉', gradient: 'linear-gradient(135deg, #fdf6ef, #c084fc)', desc: 'Warm cream · Rose accent bar · Soft aesthetic' },
  { id: 'neo',        live: true,  name: 'Neo',        symbol: '◼', gradient: 'linear-gradient(135deg, #ffe033, #f5f4f0)', desc: 'Yellow header · Bold type · Neo-brutalist'     },
]

/* ── StyleCard (dark theme) ── */
function StyleCard({ s, i, onClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: i * 0.06 }}
      whileHover={{ y: -8, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      style={{ width: 160, flexShrink: 0, cursor: 'pointer' }}
    >
      <div style={{
        height: 224, borderRadius: 16, overflow: 'hidden', position: 'relative',
        border: '1.5px solid rgba(255,255,255,0.1)',
        boxShadow: s.live ? '0 8px 32px rgba(0,0,0,0.5)' : '0 4px 12px rgba(0,0,0,0.4)',
        transition: 'box-shadow 0.25s',
      }}>
        {s.live ? (
          <TemplateThumb width={160} height={224} template={s.id} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: s.gradient, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: 0.7 }}>
            <span style={{ fontSize: 36 }}>{s.symbol}</span>
            <span style={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.75)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Coming Soon</span>
          </div>
        )}
      </div>
      <div style={{ padding: '10px 2px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>{s.name}</span>
        {s.live
          ? <span style={{ fontSize: 9, fontWeight: 700, color: '#22c55e', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', padding: '2px 7px', borderRadius: 20 }}>Live</span>
          : <span style={{ fontSize: 9, fontWeight: 600, color: 'rgba(255,255,255,0.3)', padding: '2px 7px' }}>Soon</span>
        }
      </div>
    </motion.div>
  )
}

/* ── TemplateRow (dark theme) ── */
function TemplateRow({ groupStyles, onSelect }) {
  const scrollRef = useRef(null)
  const [paused, setPaused] = useState(false)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(true)
  const CARD_STEP = 174

  const scrollTo = useCallback((dir) => {
    const el = scrollRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    if (dir > 0) {
      el.scrollLeft >= max - 8
        ? (el.scrollLeft = 0)
        : el.scrollBy({ left: CARD_STEP * 2, behavior: 'smooth' })
    } else {
      el.scrollLeft <= 8
        ? (el.scrollLeft = max)
        : el.scrollBy({ left: -CARD_STEP * 2, behavior: 'smooth' })
    }
  }, [])

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => {
      const el = scrollRef.current
      if (!el) return
      const max = el.scrollWidth - el.clientWidth
      el.scrollLeft >= max - 8
        ? (el.scrollLeft = 0)
        : el.scrollBy({ left: CARD_STEP, behavior: 'smooth' })
    }, 4000)
    return () => clearInterval(id)
  }, [paused, groupStyles])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const update = () => {
      setCanLeft(el.scrollLeft > 8)
      setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 8)
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    return () => el.removeEventListener('scroll', update)
  }, [groupStyles])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollLeft = 0
  }, [groupStyles])

  return (
    <div style={{ position: 'relative' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setTimeout(() => setPaused(false), 2500)}>

      <AnimatePresence>
        {canLeft && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ position: 'absolute', left: 0, top: 0, bottom: 16, width: 72, zIndex: 3,
              display: 'flex', alignItems: 'center', justifyContent: 'flex-start', paddingLeft: 4,
              background: 'linear-gradient(to right, #0A0A10 35%, transparent)' }}>
            <motion.button onClick={() => scrollTo(-1)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, color: 'rgba(255,255,255,0.4)', display: 'flex' }}
              whileHover={{ scale: 1.3, color: 'rgba(0,0,0,0.75)' }} whileTap={{ scale: 0.85 }} transition={{ duration: 0.15 }}>
              <ChevronLeft size={20} />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <div ref={scrollRef} style={{ overflowX: 'auto', scrollbarWidth: 'none', msOverflowStyle: 'none',
        WebkitOverflowScrolling: 'touch', touchAction: 'pan-x' }}
        className="[&::-webkit-scrollbar]:hidden">
        <div style={{ display: 'flex', gap: 14, padding: '4px 16px 16px' }}>
          {groupStyles.map((s, i) => (
            <StyleCard key={s.id} s={s} i={i} onClick={() => onSelect(s)} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {canRight && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ position: 'absolute', right: 0, top: 0, bottom: 16, width: 72, zIndex: 3,
              display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 4,
              background: 'linear-gradient(to left, #0A0A10 35%, transparent)' }}>
            <motion.button onClick={() => scrollTo(1)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, color: 'rgba(255,255,255,0.4)', display: 'flex' }}
              whileHover={{ scale: 1.3, color: 'rgba(0,0,0,0.75)' }} whileTap={{ scale: 0.85 }} transition={{ duration: 0.15 }}>
              <ChevronRight size={20} />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const STYLE_GROUP_IDS = [
  { labelKey: 'tpl_group1', subKey: 'tpl_group1_sub', ids: ['lotus', 'artDeco', 'floralVine', 'peacock', 'mandala', 'celestial', 'bridal'] },
  { labelKey: 'tpl_group2', subKey: 'tpl_group2_sub', ids: ['minimal', 'royal', 'modern', 'amethyst', 'ember', 'rose', 'midnight'] },
  { labelKey: 'tpl_group3', subKey: 'tpl_group3_sub', ids: ['noir', 'aurora', 'editorial', 'bloom', 'neo'] },
]

/* ── TemplateModal (keep dark — modals look great with contrast) ── */
function TemplateModal({ s, onClose, onStart }) {
  const { t } = useLanguage()
  const [current, setCurrent] = useState(s)
  const initialGroupIdx = STYLE_GROUP_IDS.findIndex(g => g.ids.includes(s.id))
  const [activeGroup, setActiveGroup] = useState(initialGroupIdx === -1 ? 0 : initialGroupIdx)
  const stripRef = useRef(null)
  const vw = typeof window !== 'undefined' ? window.innerWidth : 480
  const isMobile = vw < 640
  const outerPad = isMobile ? 16 : 24
  const bodyPadH = isMobile ? 16 : 28
  const previewW = Math.min(400, vw - outerPad * 2 - bodyPadH * 2)

  const groupStyles = STYLE_GROUP_IDS[activeGroup].ids
    .map(id => STYLES.find(st => st.id === id))
    .filter(st => st && st.live)

  useEffect(() => {
    if (stripRef.current) stripRef.current.scrollLeft = 0
  }, [activeGroup])

  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    const idx = groupStyles.findIndex(st => st.id === current.id)
    if (idx === -1) return
    const thumb = strip.children[idx]
    if (thumb) thumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [current.id])

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.80)', zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: outerPad }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 24 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
        style={{ background: '#0f0f1a', borderRadius: isMobile ? 20 : 24, overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.1)', width: '100%', maxWidth: 880, maxHeight: '90vh',
          display: 'flex', flexDirection: 'column' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: isMobile ? '12px 16px' : '16px 28px',
          borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <span style={{ fontSize: isMobile ? 18 : 22, flexShrink: 0 }}>{current.symbol}</span>
            <span style={{ fontSize: isMobile ? 15 : 17, fontWeight: 700, color: 'white', fontFamily: 'serif',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{current.name}</span>
            {current.live && <span style={{ fontSize: 10, fontWeight: 700, color: '#22c55e', background: 'rgba(34,197,94,0.12)',
              border: '1px solid rgba(34,197,94,0.25)', padding: '3px 8px', borderRadius: 20, letterSpacing: '0.08em', flexShrink: 0 }}>
              {t('tpl_available')}
            </span>}
          </div>
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.15)',
            background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'rgba(255,255,255,0.5)', flexShrink: 0, marginLeft: 12 }}>
            <X size={15} />
          </button>
        </div>

        {/* Preview — scrollable */}
        <div style={{ overflowY: 'auto', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', padding: isMobile ? `16px ${bodyPadH}px 12px` : '24px 28px 16px',
          background: 'rgba(201,160,53,0.03)' }}>
          <AnimatePresence mode="wait">
            <motion.div key={current.id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}>
              <LivePreview containerW={previewW} shadow={false} template={current.id} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Thumbnail strip — group tabs + templates */}
        <div style={{ flexShrink: 0, borderTop: '1px solid rgba(255,255,255,0.07)', background: '#0a0a12' }}>
          {/* Group tabs */}
          <div style={{ display: 'flex', gap: 6, padding: '10px 16px 8px',
            overflowX: 'auto', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            className="[&::-webkit-scrollbar]:hidden">
            {STYLE_GROUP_IDS.map((group, gi) => (
              <button key={group.labelKey} onClick={() => setActiveGroup(gi)} style={{
                padding: '5px 14px', borderRadius: 100, fontSize: 11, fontWeight: 600,
                cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0, border: 'none',
                background: activeGroup === gi ? 'rgba(237,137,54,0.15)' : 'rgba(107,70,193,0.1)',
                color: activeGroup === gi ? '#ed8936' : 'rgba(255,255,255,0.5)',
                outline: activeGroup === gi ? '1px solid rgba(237,137,54,0.4)' : '1px solid rgba(107,70,193,0.3)',
                transition: 'all 0.18s',
              }}>
                {t(group.labelKey)}
                <span style={{ marginLeft: 5, fontSize: 10, opacity: 0.6 }}>{group.ids.length}</span>
              </button>
            ))}
          </div>
          {/* Thumbnails */}
          <div ref={stripRef}
            style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '2px 16px 12px',
              scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            className="[&::-webkit-scrollbar]:hidden">
            {groupStyles.map(st => (
              <div key={st.id} onClick={() => setCurrent(st)}
                style={{ flexShrink: 0, cursor: 'pointer', display: 'flex', flexDirection: 'column',
                  alignItems: 'center', gap: 4 }}>
                <div style={{ borderRadius: 8, overflow: 'hidden',
                  border: `2px solid ${current.id === st.id ? 'rgba(237,137,54,0.75)' : 'rgba(255,255,255,0.06)'}`,
                  boxShadow: current.id === st.id ? '0 0 10px rgba(237,137,54,0.3)' : 'none',
                  outline: current.id === st.id ? '1px solid rgba(237,137,54,0.2)' : 'none',
                  outlineOffset: 2, transition: 'border-color 0.18s, box-shadow 0.18s' }}>
                  <TemplateThumb width={64} height={90} template={st.id} />
                </div>
                <span style={{ fontSize: 10, fontWeight: current.id === st.id ? 700 : 400,
                  color: current.id === st.id ? '#ed8936' : 'rgba(255,255,255,0.35)',
                  whiteSpace: 'nowrap', transition: 'color 0.18s' }}>
                  {st.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA footer */}
        <div style={{ flexShrink: 0, padding: isMobile ? '12px 16px 18px' : '14px 28px 20px',
          borderTop: '1px solid rgba(255,255,255,0.07)', background: '#0f0f1a',
          display: 'flex', justifyContent: 'center' }}>
          <button onClick={() => onStart(current.id)} className="btn-amber"
            style={{ padding: isMobile ? '11px 28px' : '13px 40px', fontSize: 15,
              width: '100%', maxWidth: 340, justifyContent: 'center' }}>
            {t('tpl_modal_btn')} <ChevronRight size={18} />
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ── TemplatesSection (dark theme) ── */
function TemplatesSection({ onStart }) {
  const [selected, setSelected] = useState(null)
  const [activeGroup, setActiveGroup] = useState(0)
  const { t } = useLanguage()

  const currentGroup = STYLE_GROUP_IDS[activeGroup]
  const groupStyles = STYLES.filter(s => currentGroup.ids.includes(s.id))

  return (
    <section id="templates" style={{ background: '#0A0A10', padding: 'clamp(48px, 8vw, 96px) 0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>

        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.6 }}
          style={{ textAlign: 'center', marginBottom: 48, padding: '0 24px' }}>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase',
            color: '#ed8936', marginBottom: 16 }}>{t('tpl_label')}</p>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700,
            lineHeight: 1.2, color: '#FFFFFF', marginBottom: 16 }}>
            {t('tpl_title').split('\n').map((line, i) => <span key={i}>{line}{i === 0 && <br />}</span>)}
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', maxWidth: 480, margin: '0 auto', fontSize: 16, lineHeight: 1.7 }}>
            {t('tpl_desc')}
          </p>
        </motion.div>

        {/* Group tabs */}
        <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.4 }} style={{ marginBottom: 16 }}>
          <div style={{ overflowX: 'auto', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            className="[&::-webkit-scrollbar]:hidden">
            <div style={{ display: 'flex', gap: 8, padding: '0 24px 4px', flexWrap: 'nowrap' }}>
              {STYLE_GROUP_IDS.map((group, gi) => (
                <button key={group.labelKey} onClick={() => setActiveGroup(gi)} style={{
                  padding: '8px 18px', borderRadius: 100, fontSize: 13, fontWeight: 600,
                  cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
                  background: activeGroup === gi ? 'rgba(237,137,54,0.12)' : 'rgba(107,70,193,0.1)',
                  color: activeGroup === gi ? '#ed8936' : 'rgba(255,255,255,0.65)',
                  border: `1px solid ${activeGroup === gi ? 'rgba(237,137,54,0.5)' : 'rgba(107,70,193,0.35)'}`,
                  transition: 'all 0.2s',
                }}>
                  {t(group.labelKey)}
                  <span style={{ marginLeft: 7, fontSize: 11, opacity: 0.6,
                    background: activeGroup === gi ? 'rgba(237,137,54,0.12)' : 'rgba(255,255,255,0.05)',
                    padding: '1px 6px', borderRadius: 10 }}>
                    {group.ids.length}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        <div style={{ padding: '0 24px', marginBottom: 12 }}>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>{t(currentGroup.subKey)}</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={activeGroup}
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.22 }}>
            <TemplateRow groupStyles={groupStyles} onSelect={setSelected} />
          </motion.div>
        </AnimatePresence>

      </div>

      <AnimatePresence>
        {selected && <TemplateModal s={selected} onClose={() => setSelected(null)} onStart={onStart} />}
      </AnimatePresence>
    </section>
  )
}

const FEATURE_ICONS = [
  { icon: Lock,     labelKey: 'feat1_label', descKey: 'feat1_desc' },
  { icon: Zap,      labelKey: 'feat2_label', descKey: 'feat2_desc' },
  { icon: Sparkles, labelKey: 'feat3_label', descKey: 'feat3_desc' },
  { icon: Download, labelKey: 'feat4_label', descKey: 'feat4_desc' },
  { icon: Heart,    labelKey: 'feat5_label', descKey: 'feat5_desc' },
  { icon: Globe,    labelKey: 'feat6_label', descKey: 'feat6_desc' },
]

/* ── Main landing page ── */
// SEO landing pages (/<topic>/) pass their heading + intro so the hero shows the page's topic
const seoPage = typeof window !== 'undefined' ? window.__SEO_PAGE__ : null
const HERO_FONT = 'Georgia, serif'
// Scroll in code: a plain #hash change would hit the app's popstate handler, and sections below the
// hero mount lazily, so re-aim once they have rendered
function scrollToGuide(e) {
  e.preventDefault()
  const go = () => document.getElementById('guide')?.scrollIntoView({ block: 'start' })
  go()
  setTimeout(go, 400)
}
const HERO_COLOR = '#FFFFFF'

export default function LandingPage({ onStart, onContinue, savedName }) {
  const { t, lang, setLang, LANGUAGES } = useLanguage()
  const { setTheme } = useTheme()
  const [openFaq, setOpenFaq] = useState(null)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const menuIsPanel = showMobileMenu && window.matchMedia('(min-width: 640px)').matches
  const NAV_LINKS = [['#templates','Templates'],['#how','How it Works'],['#features','Features'],['/blog/','Blog']]
  const NAV_ICONS = { '#templates': LayoutTemplate, '#how': Zap, '#features': Sparkles, '/blog/': BookOpen }

  const HOW_STEPS = [
    { num: '01', titleKey: 'how_s1_title', descKey: 'how_s1_desc' },
    { num: '02', titleKey: 'how_s2_title', descKey: 'how_s2_desc' },
    { num: '03', titleKey: 'how_s3_title', descKey: 'how_s3_desc' },
  ]
  const FAQ_KEYS = [
    ['faq_q1','faq_a1'], ['faq_q2','faq_a2'], ['faq_q3','faq_a3'],
    ['faq_q4','faq_a4'], ['faq_q5','faq_a5'],
  ]

  return (
    <div style={{ background: '#060608', minHeight: '100vh', color: '#ffffff' }}>

      {/* ── STICKY NAV ── */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(6,6,8,0.92)', backdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 clamp(16px, 4vw, 24px)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 'clamp(56px, 8vh, 68px)' }}>

          {/* Logo */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'default', flexShrink: 0 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10,
              background: 'linear-gradient(135deg, #C8960C, #F0B820)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(237,137,54,0.45)' }}>
              <span style={{ fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 700, color: '#1a0a00', lineHeight: 1 }}>B</span>
            </div>
            <span className="hidden sm:inline" style={{ fontFamily: 'Georgia, serif', fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '-0.01em' }}>Bandhan</span>
          </motion.div>

          {/* Nav links – laptop/desktop only, everything else uses the hamburger menu */}
          <nav className="hidden lg:flex" style={{ gap: 8 }}>
            {NAV_LINKS.map(([href, label]) => (
              <a key={href} href={href}
                style={{ fontSize: 13, fontWeight: 600, textDecoration: 'none', transition: 'all 0.2s',
                  padding: '7px 16px', borderRadius: 100,
                  background: 'rgba(107, 70, 193, 0.1)',
                  border: '1px solid rgba(107, 70, 193, 0.35)',
                  color: 'rgba(255,255,255,0.65)' }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(237,137,54,0.1)'
                  e.currentTarget.style.borderColor = 'rgba(237,137,54,0.6)'
                  e.currentTarget.style.color = '#ed8936'
                  e.currentTarget.style.boxShadow = '0 0 14px rgba(237,137,54,0.18)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(107, 70, 193, 0.1)'
                  e.currentTarget.style.borderColor = 'rgba(107, 70, 193, 0.35)'
                  e.currentTarget.style.color = 'rgba(255,255,255,0.65)'
                  e.currentTarget.style.boxShadow = 'none'
                }}>
                {label}
              </a>
            ))}
          </nav>

          {/* Right */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <div className="hidden lg:block"><LanguageSwitcher compact /></div>
            <button onClick={() => setShowMobileMenu(true)} className="flex lg:hidden" aria-label="Open menu"
              style={{ alignItems: 'center', justifyContent: 'center',
                width: 34, height: 34, borderRadius: 10, background: 'transparent',
                border: '1.5px solid rgba(255,255,255,0.18)', color: 'rgba(255,255,255,0.75)',
                cursor: 'pointer' }}>
              <Menu size={16} />
            </button>
            <button onClick={() => setTheme('light')} className="hidden lg:inline-flex" style={{
              alignItems: 'center', gap: 5,
              padding: '6px 14px', borderRadius: 100, fontSize: 13, fontWeight: 600,
              background: 'transparent', border: '1.5px solid rgba(255,255,255,0.18)',
              color: 'rgba(255,255,255,0.55)', cursor: 'pointer', transition: 'all 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)'; e.currentTarget.style.color = '#fff' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)'; e.currentTarget.style.color = 'rgba(255,255,255,0.55)' }}>
              <Sun size={13} /> Light
            </button>
            <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }} onClick={() => (savedName ? onContinue() : onStart())} className="hidden lg:inline-flex btn-amber"
              style={{ padding: '10px 20px', fontSize: 14 }}>
              {t('begin_free')} <ChevronRight style={{ width: 16, height: 16 }} />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Menu — phones: bottom sheet. Tablets (iPad): dropdown panel under the ☰ button, top-right.
          Laptops have no ☰ (every item is in the top bar). Layout lives in classes: an inline display
          would override lg:hidden, which is how the old sheet showed up mid-screen on laptops. */}
      <AnimatePresence>
        {showMobileMenu && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setShowMobileMenu(false)}
            className="flex lg:hidden items-end justify-center sm:items-start sm:justify-end sm:pt-[60px] sm:pr-4"
            style={{ position: 'fixed', inset: 0, zIndex: 150, background: 'rgba(0,0,0,0.75)', }}
          >
            <motion.div
              initial={menuIsPanel ? { opacity: 0, y: -8, scale: 0.98 } : { y: '100%' }}
              animate={menuIsPanel ? { opacity: 1, y: 0, scale: 1 } : { y: 0 }}
              exit={menuIsPanel ? { opacity: 0, y: -8, scale: 0.98 } : { y: '100%' }}
              transition={menuIsPanel ? { duration: 0.16 } : { type: 'spring', damping: 26, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="sm:!max-w-[360px] sm:!rounded-[20px] sm:!max-h-[calc(100vh-80px)] sm:!pt-5 sm:!pb-5"
              style={{ background: '#0f0f1a', borderTopLeftRadius: 28, borderTopRightRadius: 28,
                width: '100%', maxWidth: 480, maxHeight: '85vh', overflowY: 'auto', padding: '10px 24px 28px',
                border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <div className="flex sm:hidden" style={{ justifyContent: 'center', marginBottom: 18 }}>
                <div style={{ width: 40, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.18)' }} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <div style={{ width: 26, height: 26, borderRadius: 8,
                    background: 'linear-gradient(135deg, #C8960C, #F0B820)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontFamily: 'Georgia, serif', fontSize: 14, fontWeight: 700, color: '#1a0a00', lineHeight: 1 }}>B</span>
                  </div>
                  <span style={{ fontFamily: 'Georgia, serif', fontSize: 17, fontWeight: 700, color: '#fff' }}>Menu</span>
                </div>
                <button onClick={() => setShowMobileMenu(false)} aria-label="Close menu"
                  style={{ background: 'rgba(255,255,255,0.06)', border: 'none', cursor: 'pointer',
                    color: 'rgba(255,255,255,0.6)', width: 32, height: 32, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={16} />
                </button>
              </div>

              {/* Nav links */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 20 }}>
                {NAV_LINKS.map(([href, label], i) => {
                  const Icon = NAV_ICONS[href]
                  return (
                    <motion.a key={href} href={href} onClick={() => setShowMobileMenu(false)}
                      initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05, duration: 0.25 }}
                      style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 16, fontWeight: 600,
                        color: '#fff', textDecoration: 'none', padding: '13px 10px', borderRadius: 12 }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <span style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                        background: 'rgba(237,137,54,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon size={16} color="#ed8936" />
                      </span>
                      {label}
                      <ChevronRight size={15} style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.25)' }} />
                    </motion.a>
                  )
                })}
              </div>

              <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '4px 0 18px' }} />

              {/* Language — flat grid, no nested dropdown inside the sheet */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Globe size={14} color="rgba(255,255,255,0.5)" />
                  <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Language</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {LANGUAGES.map(l => (
                    <button key={l.code} onClick={() => { setLang(l.code); setShowMobileMenu(false) }}
                      style={{ padding: '10px 4px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                        background: lang === l.code ? 'rgba(237,137,54,0.15)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${lang === l.code ? 'rgba(237,137,54,0.5)' : 'rgba(255,255,255,0.08)'}`,
                        color: lang === l.code ? '#ed8936' : 'rgba(255,255,255,0.7)' }}>
                      {l.nativeName}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme */}
              <button onClick={() => { setTheme('light'); setShowMobileMenu(false) }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', marginBottom: 20,
                  padding: '11px 16px', borderRadius: 100, fontSize: 14, fontWeight: 600,
                  background: 'transparent', border: '1.5px solid rgba(255,255,255,0.18)',
                  color: 'rgba(255,255,255,0.75)', cursor: 'pointer' }}>
                <Sun size={14} /> Switch to Light theme
              </button>

              {/* CTA */}
              <button onClick={() => { setShowMobileMenu(false); savedName ? onContinue() : onStart() }} className="btn-amber"
                style={{ width: '100%', justifyContent: 'center', padding: '14px 0', fontSize: 15 }}>
                {t('begin_free')} <ChevronRight size={16} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── HERO ── */}
      <section className="flex items-start xl:min-h-[92vh] xl:items-center"
        style={{ background: '#060608', position: 'relative', overflowX: 'clip' }}>
        {/* Background */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          {/* Subtle grid */}
          <div style={{ position: 'absolute', inset: 0,
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
            maskImage: 'radial-gradient(ellipse 85% 85% at 50% 50%, black 30%, transparent 100%)' }} />
        </div>

        <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'clamp(48px, 8vw, 80px) clamp(16px, 4vw, 24px)', width: '100%',
          display: 'flex', alignItems: 'center', gap: 'clamp(24px, 4vw, 48px)', position: 'relative', zIndex: 1 }}>

          {/* Left column */}
          <div style={{ flex: 1, maxWidth: 600 }}>

            {/* Badge */}
            <motion.div custom={0} variants={fadeUp} initial="hidden" animate="show"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 16px',
                borderRadius: 100, background: 'rgba(237,137,54,0.1)', border: '1px solid rgba(237,137,54,0.28)',
                marginBottom: 32 }}>
              <Sparkles style={{ width: 13, height: 13, color: '#ed8936' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#ed8936', letterSpacing: '0.02em' }}>{t('badge')}</span>
            </motion.div>

            {/* Headline — SEO pages (/<topic>/) open with their own topic instead of the homepage headline */}
            {seoPage?.h1 ? (
            <motion.h1 custom={1} variants={fadeUp} initial="hidden" animate="show"
              style={{ fontFamily: HERO_FONT, fontSize: 'clamp(28px, 5vw, 60px)', fontWeight: 700, lineHeight: 1.25,
                color: HERO_COLOR, marginBottom: 24, letterSpacing: '-0.01em' }}>
              {seoPage.h1}
            </motion.h1>
            ) : (
            <motion.h1 custom={1} variants={fadeUp} initial="hidden" animate="show"
              style={{ fontFamily: 'Georgia, serif',
                fontSize: 'clamp(28px, 6vw, 78px)',
                fontWeight: 700, lineHeight: 1.07, color: '#FFFFFF', marginBottom: 28,
                letterSpacing: '-0.02em' }}>
              {t('headline1')}<br />
              <span style={{
                background: 'linear-gradient(90deg, #C8960C 0%, #F5D060 40%, #E8B020 70%, #C8960C 100%)',
                backgroundSize: '200% auto',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                fontStyle: lang === 'en' ? 'italic' : 'normal',
                animation: 'shimmer 5s linear infinite',
              }}>
                {t('headline2')}
              </span>
            </motion.h1>
            )}

            {/* Tagline */}
            <motion.p custom={2} variants={fadeUp} initial="hidden" animate="show"
              style={{ fontSize: 'clamp(15px, 2.5vw, 19px)', color: 'rgba(255,255,255,0.46)', lineHeight: 1.78, marginBottom: 'clamp(24px, 4vw, 40px)', maxWidth: 500 }}>
              {seoPage?.intro || t('tagline')}
            </motion.p>
            {seoPage?.h1 && (
              <a href="#guide" onClick={scrollToGuide} style={{ display: 'inline-block', fontSize: 14, fontWeight: 600, color: HERO_COLOR, textDecoration: 'underline', textUnderlineOffset: 4, margin: '-12px 0 24px' }}>
                {t('seo_guide_link')}
              </a>
            )}

            {/* CTAs */}
            <motion.div custom={3} variants={fadeUp} initial="hidden" animate="show"
              style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 40 }}>
              {savedName ? (
                <>
                  <button onClick={onContinue} className="btn-amber" style={{ fontSize: 'clamp(14px, 2vw, 17px)', padding: 'clamp(11px, 2vw, 15px) clamp(20px, 4vw, 32px)', borderRadius: 14 }}>
                    {t('cta_continue')} <ChevronRight style={{ width: 18, height: 18 }} />
                  </button>
                  <button onClick={onStart} className="btn-ghost" style={{ fontSize: 'clamp(14px, 2vw, 17px)', padding: 'clamp(11px, 2vw, 15px) clamp(20px, 4vw, 32px)', borderRadius: 14 }}>
                    {t('cta_fresh')}
                  </button>
                </>
              ) : (
                <>
                  <button onClick={onStart} className="btn-amber" style={{ fontSize: 'clamp(14px, 2vw, 17px)', padding: 'clamp(11px, 2vw, 15px) clamp(20px, 4vw, 32px)', borderRadius: 14 }}>
                    {t('cta_create')} <ChevronRight style={{ width: 18, height: 18 }} />
                  </button>
                  <a href="#templates" className="btn-ghost" style={{ fontSize: 'clamp(14px, 2vw, 17px)', padding: 'clamp(11px, 2vw, 15px) clamp(20px, 4vw, 32px)', borderRadius: 14, textDecoration: 'none' }}>
                    {t('cta_explore')}
                  </a>
                </>
              )}
            </motion.div>

            {savedName && (
              <motion.p custom={3.5} variants={fadeUp} initial="hidden" animate="show"
                style={{ fontSize: 13, color: '#22c55e', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 24 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', flexShrink: 0 }} />
                <span>{t('progress_saved')} <strong>{savedName}</strong>{t('pick_up')}</span>
              </motion.p>
            )}

            {/* Trust pills */}
            <motion.div custom={4} variants={fadeUp} initial="hidden" animate="show"
              style={{ display: 'flex', flexWrap: 'wrap', gap: 24, fontSize: 14, color: 'rgba(255,255,255,0.32)', marginBottom: 32 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Shield style={{ width: 15, height: 15, color: '#22c55e' }} /> {t('pill_private')}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Download style={{ width: 15, height: 15, color: '#60a5fa' }} /> {t('pill_pdf')}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Heart style={{ width: 15, height: 15, color: '#e879a0', fill: '#e879a0' }} /> {t('pill_free')}
              </span>
            </motion.div>

            {/* Social proof */}
            <motion.div custom={5} variants={fadeUp} initial="hidden" animate="show"
              style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13, color: 'rgba(255,255,255,0.32)' }}>
              <div style={{ display: 'flex' }}>
                {['#a78bfa','#f472b6','#fb923c','#34d399'].map((c, i) => (
                  <div key={i} style={{ width: 30, height: 30, borderRadius: '50%', background: c,
                    border: '2.5px solid #060608', fontSize: 11, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', color: '#fff', fontWeight: 700, marginLeft: i === 0 ? 0 : -11 }}>
                    {['P','R','D','A'][i]}
                  </div>
                ))}
              </div>
              <span>Trusted by <strong style={{ color: 'rgba(255,255,255,0.8)', fontWeight: 700 }}>12,000+</strong> families across India</span>
            </motion.div>
          </div>

          {/* All templates marquee — md+ */}
          <div className="flex-1 hidden md:flex items-center justify-center" style={{ overflow: 'hidden', padding: '0 8px' }}>
            <div style={{ width: '100%', overflow: 'hidden',
              maskImage: 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)',
              WebkitMaskImage: 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)' }}>
              {/* Row 1 — scrolls left */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 12, width: 'max-content',
                animation: 'marqueeLeft 36s linear infinite' }}>
                {[...STYLES, ...STYLES].map((s, i) => (
                  <div key={i}
                    onClick={() => document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' })}
                    style={{ flexShrink: 0, borderRadius: 10, overflow: 'hidden', cursor: 'pointer',
                      boxShadow: '0 6px 20px rgba(0,0,0,0.55)', transition: 'transform 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
                    <TemplateThumb width={84} height={118} template={s.id} />
                  </div>
                ))}
              </div>
              {/* Row 2 — scrolls right */}
              <div style={{ display: 'flex', gap: 12, width: 'max-content',
                animation: 'marqueeRight 44s linear infinite' }}>
                {[...STYLES, ...STYLES].map((s, i) => (
                  <div key={i}
                    onClick={() => document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' })}
                    style={{ flexShrink: 0, borderRadius: 10, overflow: 'hidden', cursor: 'pointer',
                      boxShadow: '0 6px 20px rgba(0,0,0,0.55)', transition: 'transform 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
                    <TemplateThumb width={84} height={118} template={s.id} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 100,
          background: 'linear-gradient(to bottom, transparent, #060608)' }} />
      </section>

      {/* ── STATS STRIP ── */}
      <div style={{ background: '#0A0A10', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: 'clamp(32px, 5vw, 52px) clamp(16px, 4vw, 24px)' }}>
        <div style={{ maxWidth: 960, margin: '0 auto', display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '24px 0' }}>
          {[
            { value: '19',      label: 'Unique Templates' },
            { value: '12,000+', label: 'Families Trusted'  },
            { value: '100%',    label: 'Private & Secure'  },
            { value: 'Free',    label: 'PDF Download'      },
          ].map(({ value, label }, i) => (
            <motion.div key={label}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
              style={{ textAlign: 'center', minWidth: 'min(140px, 45%)', padding: '0 clamp(12px, 2.5vw, 28px)',
                borderRight: i < 3 ? '1px solid rgba(255,255,255,0.055)' : 'none' }}>
              <div style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: 700, color: '#ed8936',
                lineHeight: 1, letterSpacing: '-0.02em', marginBottom: 8 }}>{value}</div>
              <div style={{ fontSize: 'clamp(11px, 1.5vw, 13px)', color: 'rgba(255,255,255,0.33)', fontWeight: 500, letterSpacing: '0.03em' }}>{label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── TEMPLATES ── */}
      <LazyMount id="templates" minHeight={640}><TemplatesSection onStart={onStart} /></LazyMount>

      {/* ── HOW IT WORKS ── */}
      <section id="how" style={{ background: '#060608', padding: 'clamp(64px, 10vw, 108px) clamp(16px, 4vw, 24px)' }}>
        <div style={{ maxWidth: 1024, margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
            style={{ textAlign: 'center', marginBottom: 'clamp(40px, 6vw, 80px)' }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase',
              color: '#ed8936', marginBottom: 16 }}>{t('how_label')}</p>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(28px, 4vw, 50px)', fontWeight: 700,
              lineHeight: 1.12, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              {t('how_title').split('\n').map((l, i) => <span key={i}>{l}{i === 0 && <br />}</span>)}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3" style={{ gap: 'clamp(32px, 4vw, 52px)', position: 'relative' }}>
            <div className="hidden sm:block" style={{ position: 'absolute', top: 43, left: '18%', right: '18%', height: 2,
              background: 'linear-gradient(to right, transparent, rgba(237,137,54,0.65) 20%, rgba(237,137,54,0.65) 80%, transparent)',
              zIndex: 0 }} />

            {HOW_STEPS.map(({ num, titleKey, descKey }, i) => (
              <motion.div key={num}
                initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.16 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', position: 'relative', zIndex: 1 }}>
                <div style={{ width: 88, height: 88, borderRadius: 26,
                  background: 'linear-gradient(135deg, rgba(237,137,54,0.18), rgba(237,137,54,0.05)), #060608',
                  border: '1px solid rgba(237,137,54,0.28)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 32, boxShadow: '0 12px 48px rgba(237,137,54,0.18), inset 0 1px 0 rgba(255,255,255,0.05)',
                  position: 'relative' }}>
                  <span style={{ fontFamily: 'Georgia, serif', fontSize: 30, fontWeight: 700,
                    color: '#ed8936', letterSpacing: '-0.02em' }}>{num}</span>
                  <div style={{ position: 'absolute', inset: -10, borderRadius: 34,
                    background: 'radial-gradient(circle, rgba(237,137,54,0.1) 0%, transparent 70%)',
                    pointerEvents: 'none' }} />
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF', marginBottom: 14, letterSpacing: '-0.01em' }}>{t(titleKey)}</h3>
                <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.4)', lineHeight: 1.78, maxWidth: 220 }}>{t(descKey)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" style={{ background: '#060608', padding: 'clamp(64px, 10vw, 108px) clamp(16px, 4vw, 24px)' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
            style={{ textAlign: 'center', marginBottom: 'clamp(32px, 5vw, 68px)' }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase',
              color: '#ed8936', marginBottom: 16 }}>{t('feat_label')}</p>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(28px, 4vw, 50px)', fontWeight: 700,
              lineHeight: 1.12, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              {t('feat_title').split('\n').map((l, i) => <span key={i}>{l}{i === 0 && <br />}</span>)}
            </h2>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20 }}>
            {FEATURE_ICONS.map(({ icon: Icon, labelKey, descKey }, i) => (
              <motion.div key={labelKey}
                initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.55, delay: i * 0.1 }}
                style={{ background: 'rgba(255,255,255,0.032)', border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: 24, padding: 'clamp(24px, 4vw, 36px) clamp(20px, 3vw, 32px)', display: 'flex', flexDirection: 'column', gap: 22,
                  cursor: 'default' }}
                whileHover={{ background: 'rgba(255,255,255,0.058)', borderColor: 'rgba(237,137,54,0.28)',
                  boxShadow: '0 20px 64px rgba(237,137,54,0.12)', y: -5 }}
                transition={{ duration: 0.22 }}>
                <div style={{ width: 60, height: 60, borderRadius: 18,
                  background: 'linear-gradient(135deg, rgba(237,137,54,0.2), rgba(237,137,54,0.05))',
                  border: '1px solid rgba(237,137,54,0.22)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  boxShadow: '0 6px 24px rgba(237,137,54,0.18)' }}>
                  <Icon style={{ width: 26, height: 26, color: '#ed8936' }} />
                </div>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: '#FFFFFF', marginBottom: 12, letterSpacing: '-0.01em' }}>{t(labelKey)}</h3>
                  <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)', lineHeight: 1.78 }}>{t(descKey)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ background: '#0A0A10', padding: 'clamp(64px, 10vw, 108px) clamp(16px, 4vw, 24px)' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
            style={{ textAlign: 'center', marginBottom: 'clamp(32px, 5vw, 68px)' }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase',
              color: '#ed8936', marginBottom: 16 }}>Loved by families</p>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(28px, 4vw, 50px)', fontWeight: 700,
              lineHeight: 1.12, color: '#FFFFFF', letterSpacing: '-0.02em' }}>What families are saying</h2>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
            {[
              { name: 'Priya S.', location: 'Hyderabad', initials: 'PS', color: '#a78bfa', rating: 5, quote: 'Made my biodata in under 10 minutes. The Lotus design is absolutely beautiful. Shared it on WhatsApp with family immediately!' },
              { name: 'Rahul M.', location: 'Mumbai',    initials: 'RM', color: '#f472b6', rating: 5, quote: 'Best free biodata maker I found. No watermarks, no sign-up needed. Downloaded a clean PDF instantly. Highly recommended.' },
              { name: 'Deepa K.', location: 'Chennai',   initials: 'DK', color: '#fb923c', rating: 5, quote: 'My whole family loved the design. Even my parents were impressed by how professional it looked. Will share with everyone.' },
            ].map(({ name, location, initials, color, rating, quote }, i) => (
              <motion.div key={name}
                initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.55, delay: i * 0.12 }}
                style={{ background: 'rgba(255,255,255,0.038)', border: '1px solid rgba(255,255,255,0.075)',
                  borderRadius: 24, padding: 'clamp(20px,4vw,36px) clamp(16px,3vw,30px)', display: 'flex', flexDirection: 'column', gap: 22,
                  position: 'relative', overflow: 'hidden' }}
                whileHover={{ borderColor: 'rgba(255,255,255,0.13)', background: 'rgba(255,255,255,0.055)' }}>

                {/* Decorative quote mark */}
                <div style={{ position: 'absolute', top: 14, right: 22, fontFamily: 'Georgia, serif',
                  fontSize: 110, color: 'rgba(237,137,54,0.07)', lineHeight: 1, pointerEvents: 'none',
                  fontWeight: 700, userSelect: 'none', zIndex: 0 }}>"</div>

                {/* Stars */}
                <div style={{ display: 'flex', gap: 3, position: 'relative', zIndex: 1 }}>
                  {Array.from({ length: rating }).map((_, j) => (
                    <svg key={j} width="15" height="15" viewBox="0 0 20 20" fill="#F0B820">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                  ))}
                </div>

                <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.62)', lineHeight: 1.8, flex: 1, position: 'relative', zIndex: 1 }}>"{quote}"</p>

                <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingTop: 16,
                  borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, fontWeight: 700, color: '#fff', flexShrink: 0,
                    boxShadow: `0 4px 16px ${color}60` }}>{initials}</div>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: '#FFFFFF', marginBottom: 3 }}>{name}</p>
                    <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.28)', display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                      {location}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ background: '#060608', padding: 'clamp(64px, 10vw, 108px) clamp(16px, 4vw, 24px)' }}>
        <div style={{ maxWidth: 1024, margin: '0 auto', display: 'grid', gap: 'clamp(40px, 6vw, 64px)', gridTemplateColumns: '1fr' }}
          className="md:grid-cols-[1fr_1.3fr]">

          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
            style={{ position: 'sticky', top: 80, alignSelf: 'start', background: '#060608', zIndex: 5, paddingBottom: 16 }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase',
              color: '#ed8936', marginBottom: 16 }}>{t('faq_label')}</p>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 700,
              lineHeight: 1.18, color: '#FFFFFF', marginBottom: 18, letterSpacing: '-0.02em' }}>{t('faq_title')}</h2>
            <p style={{ color: 'rgba(255,255,255,0.37)', lineHeight: 1.8, fontSize: 15, marginBottom: 36 }}>{t('faq_desc')}</p>
            <button onClick={onStart} className="btn-amber" style={{ padding: '13px 28px', fontSize: 15, borderRadius: 12 }}>
              {t('cta_create')} <ChevronRight style={{ width: 16, height: 16 }} />
            </button>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.1 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {FAQ_KEYS.map(([qk, ak], idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={qk} style={{
                  border: `1px solid ${isOpen ? 'rgba(237,137,54,0.22)' : 'rgba(255,255,255,0.07)'}`,
                  background: isOpen ? 'rgba(237,137,54,0.045)' : 'rgba(255,255,255,0.022)',
                  borderRadius: 16, overflow: 'hidden', transition: 'border-color 0.2s, background 0.2s',
                }}>
                  <button onClick={() => setOpenFaq(isOpen ? null : idx)}
                    style={{ width: '100%', padding: '20px 22px', display: 'flex', alignItems: 'center',
                      justifyContent: 'space-between', gap: 14, background: 'none', border: 'none',
                      cursor: 'pointer', textAlign: 'left' }}>
                    <span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.45,
                      color: isOpen ? '#ed8936' : '#FFFFFF', transition: 'color 0.2s' }}>{t(qk)}</span>
                    <motion.div animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.22 }}
                      style={{ width: 28, height: 28, borderRadius: 9, flexShrink: 0,
                        background: isOpen ? 'rgba(237,137,54,0.18)' : 'rgba(255,255,255,0.07)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'background 0.2s' }}>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <line x1="6" y1="2" x2="6" y2="10" stroke={isOpen ? '#ed8936' : 'rgba(255,255,255,0.4)'} strokeWidth="1.5" strokeLinecap="round"/>
                        <line x1="2" y1="6" x2="10" y2="6" stroke={isOpen ? '#ed8936' : 'rgba(255,255,255,0.4)'} strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                    </motion.div>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                        style={{ overflow: 'hidden' }}>
                        <p style={{ padding: '0 22px 22px', fontSize: 14, color: 'rgba(255,255,255,0.46)', lineHeight: 1.8 }}>
                          {t(ak)}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* ── BLOG GUIDES ── */}
      <section style={{ background: '#080810', padding: 'clamp(64px, 10vw, 112px) clamp(16px, 4vw, 24px)',
        borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.7 }}
            style={{ marginBottom: 48 }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase',
              color: '#ed8936', marginBottom: 14 }}>Guides & Tips</p>
            <h2 className="leading-tight" style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(28px, 4.5vw, 44px)',
              fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.02em', marginBottom: 14 }}>
              From our guides
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.42)', fontSize: 'clamp(14px, 2vw, 16px)', maxWidth: 480, lineHeight: 1.7 }}>
              Real advice on writing a biodata that actually gets responses.
            </p>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 20 }}>
            {[
              { href: '/blog/how-to-write-marriage-biodata/', tag: 'Writing Guide', tagColor: '#7c3aed',
                title: 'How to Write a Biodata That Gets Responses', time: '8 min read', date: 'Jun 2, 2026' },
              { href: '/blog/what-to-include-in-marriage-biodata/', tag: 'Content Guide', tagColor: '#0d9488',
                title: 'What to Include, and What to Leave Out', time: '7 min read', date: 'May 20, 2026' },
              { href: '/blog/biodata-about-me-examples/', tag: 'Examples', tagColor: '#d97706',
                title: 'About Me Section: What Actually Works', time: '9 min read', date: 'May 8, 2026' },
              { href: '/blog/marriage-biodata-format-by-religion/', tag: 'Format Guide', tagColor: '#be185d',
                title: 'How Biodata Format Changes by Religion', time: '10 min read', date: 'Apr 28, 2026' },
              { href: '/blog/marriage-biodata-photo-guide/', tag: 'Photo Guide', tagColor: '#059669',
                title: 'The Honest Guide to Your Biodata Photo', time: '6 min read', date: 'Apr 14, 2026' },
              { href: '/blog/biodata-mistakes-to-avoid/', tag: 'Common Mistakes', tagColor: '#dc2626',
                title: '5 Things That Get Biodatas Dismissed Immediately', time: '7 min read', date: 'Apr 1, 2026' },
            ].map(({ href, tag, tagColor, title, time, date }, i) => (
              <motion.a key={href} href={href}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.07 }}
                style={{ display: 'block', padding: '24px', borderRadius: 16, textDecoration: 'none',
                  background: 'rgba(255,255,255,0.032)', border: '1px solid rgba(255,255,255,0.07)',
                  transition: 'border-color 0.2s, background 0.2s, transform 0.2s' }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'rgba(200,150,12,0.35)'
                  e.currentTarget.style.background = 'rgba(200,150,12,0.05)'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'
                  e.currentTarget.style.background = 'rgba(255,255,255,0.032)'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}>
                <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
                  textTransform: 'uppercase', color: tagColor, background: `${tagColor}1a`,
                  padding: '3px 10px', borderRadius: 100, marginBottom: 14, border: `1px solid ${tagColor}30` }}>
                  {tag}
                </span>
                <p style={{ fontSize: 15, fontWeight: 600, color: '#FFFFFF', lineHeight: 1.5, marginBottom: 16 }}>
                  {title}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.32)' }}>{time} · {date}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#C8960C' }}>Read →</span>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section style={{ background: '#0A0A10', padding: 'clamp(72px, 12vw, 128px) clamp(16px, 4vw, 24px)', position: 'relative', overflow: 'hidden',
        borderTop: '1px solid rgba(255,255,255,0.05)' }}>

        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.8 }}
          style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>

          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase',
            color: '#ed8936', marginBottom: 24 }}>Start for free</p>

          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(36px, 5.5vw, 68px)', fontWeight: 700,
            lineHeight: 1.08, color: '#FFFFFF', marginBottom: 26, letterSpacing: '-0.025em' }}>
            {t('cta_title1')}<br />
            <span style={{
              background: 'linear-gradient(90deg, #C8960C 0%, #F5D060 45%, #E8B020 70%, #C8960C 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              fontStyle: lang === 'en' ? 'italic' : 'normal',
            }}>
              {t('cta_title2')}
            </span>
          </h2>

          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 'clamp(15px,2vw,18px)', lineHeight: 1.8,
            maxWidth: 500, margin: '0 auto clamp(24px,5vw,52px)' }}>
            {t('cta_subtitle').split('\n').map((l, i) => <span key={i}>{l}{i === 0 && <br />}</span>)}
          </p>

          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 28 }}>
            <button onClick={onStart} className="btn-amber" style={{ fontSize: 'clamp(15px, 2vw, 18px)', padding: 'clamp(13px, 2vw, 18px) clamp(28px, 5vw, 52px)', borderRadius: 14 }}>
              {t('cta_btn')} <ChevronRight style={{ width: 20, height: 20 }} />
            </button>
            <a href="#templates" className="btn-ghost" style={{ fontSize: 'clamp(15px, 2vw, 18px)', padding: 'clamp(13px, 2vw, 18px) clamp(22px, 3.5vw, 34px)', borderRadius: 14, textDecoration: 'none' }}>
              {t('cta_explore')}
            </a>
          </div>

          <p style={{ color: 'rgba(255,255,255,0.48)', fontSize: 13 }}>
            No sign-up required · 100% free · Instant PDF download
          </p>
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: '#060608', padding: 'clamp(32px, 5vw, 48px) clamp(16px, 4vw, 24px)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center',
            justifyContent: 'space-between', gap: 24, marginBottom: 32, paddingBottom: 32,
            borderBottom: '1px solid rgba(255,255,255,0.05)' }}>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10,
                background: 'linear-gradient(135deg, #C8960C, #F0B820)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 3px 12px rgba(237,137,54,0.38)' }}>
                <span style={{ fontFamily: 'Georgia, serif', fontSize: 16, fontWeight: 700, color: '#1a0a00', lineHeight: 1 }}>B</span>
              </div>
              <span style={{ fontFamily: 'Georgia, serif', color: 'rgba(255,255,255,0.82)', fontWeight: 700, fontSize: 19 }}>Bandhan</span>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {NAV_LINKS.map(([href, label]) => (
                <a key={href} href={href}
                  style={{ fontSize: 13, fontWeight: 600, textDecoration: 'none', transition: 'all 0.2s',
                    padding: '7px 16px', borderRadius: 100,
                    background: 'rgba(107, 70, 193, 0.1)',
                    border: '1px solid rgba(107, 70, 193, 0.35)',
                    color: 'rgba(255,255,255,0.65)' }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(237,137,54,0.1)'
                    e.currentTarget.style.borderColor = 'rgba(237,137,54,0.6)'
                    e.currentTarget.style.color = '#ed8936'
                    e.currentTarget.style.boxShadow = '0 0 14px rgba(237,137,54,0.18)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(107, 70, 193, 0.1)'
                    e.currentTarget.style.borderColor = 'rgba(107, 70, 193, 0.35)'
                    e.currentTarget.style.color = 'rgba(255,255,255,0.65)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}>
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <p style={{ color: 'rgba(255,255,255,0.42)', fontSize: 12 }}>{t('footer_tagline')}</p>
            <span style={{ color: 'rgba(255,255,255,0.42)', fontSize: 12 }}>© 2026 Bandhan · The Wedding Labs</span>
          </div>
          <FormatLinks color="rgba(255,255,255,0.42)" />
        </div>
      </footer>

    </div>
  )
}
