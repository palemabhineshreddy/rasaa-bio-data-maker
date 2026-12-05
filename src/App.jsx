import { useState, useEffect, lazy, Suspense } from 'react'
import LandingPageLight from './pages/LandingPageLight'
import { ThemeProvider, useTheme } from './contexts/ThemeContext'
import { track } from './utils/analytics'
import SeoContent from './components/SeoContent'
import ExitSurvey, { exitSurveyAvailable } from './components/ExitSurvey'
import { DEFAULT_FIELD_ORDER } from './utils/fieldGroups'
import { markDraftCookie } from './utils/draftTransfer'

// Only one landing page and (until Create is clicked) no builder is needed for first paint
const LandingPage = lazy(() => import('./pages/LandingPage'))
const loadBuilder = () => import('./pages/BuilderPage')
const BuilderPage = lazy(loadBuilder)

const LS_KEY = 'bandhan_biodata_v1'

const EMPTY_FORM = {
  // Personal
  fullName: '', dateOfBirth: '', age: '', gender: '',
  height: '', weight: '', bloodGroup: '',
  religion: '', caste: '', subCaste: '', motherTongue: '',
  // Education & Career
  education: '', college: '', occupation: '',
  company: '', income: '', workLocation: '',
  // Family
  fatherName: '', fatherOccupation: '',
  motherName: '', motherOccupation: '',
  brothers: '', sisters: '',
  familyType: '', familyStatus: '', nativePlace: '',
  // About & Expectations
  about: '', partnerExpectations: '',
  rashi: '', nakshatra: '', gotra: '', manglik: '',
  // Contact
  address: '', city: '', state: '', phone: '', email: '',
  // Photo & Template
  photo: null,
  photoOriginal: null,
  photoCrop: null,
  photoPosition: { x: 50, y: 20 },
  textSize: 'm',
  textCase: 'normal',
  template: 'lotus',
  sloganLanguage: 'auto',
  // User-defined rows
  customFields: [],
  // Field display order (per section) — drag to reorder in the builder
  fieldOrder: DEFAULT_FIELD_ORDER,
  // Optional section visibility toggles
  sectionsEnabled: { about: false, partnerExpectations: false, horoscope: false },
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return null
    return { ...EMPTY_FORM, ...JSON.parse(raw) }
  } catch {
    return null
  }
}

function AppInner() {
  const [view, setView] = useState('landing')
  // Step the user was on when they left the builder early → asks "What stopped you?" on the landing page
  const [exitStep, setExitStep] = useState(null)
  const { theme } = useTheme()
  const [formData, setFormData] = useState(() => loadSaved() ?? EMPTY_FORM)

  // Handle browser back button — popstate fires when user presses browser back
  useEffect(() => {
    const handlePopState = () => {
      setView('landing')
      window.scrollTo(0, 0)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const updateForm = (fields) => setFormData(prev => {
    const next = { ...prev, ...fields }
    try {
      const { photo, photoOriginal, ...rest } = next
      localStorage.setItem(LS_KEY, JSON.stringify(rest))
    } catch {}
    markDraftCookie()
    return next
  })

  // Warm the builder chunk once the landing page has settled, so Create feels instant
  useEffect(() => {
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 2500))
    const h = idle(() => { loadBuilder().catch(() => {}) })
    return () => (window.cancelIdleCallback || clearTimeout)(h)
  }, [])

  useEffect(() => {
    try {
      if (sessionStorage.getItem('bandhan_landing_seen')) return
      sessionStorage.setItem('bandhan_landing_seen', '1')
    } catch {}
    track.landingViewed()
  }, [])

  const goToBuilder = () => {
    // Push a history entry so browser back returns to landing, not Google
    history.pushState({ view: 'builder' }, '', '/')
    setView('builder')
  }

  const startBuilder = (rawStyleId) => {
    // Some buttons pass `onClick={onStart}` directly, so the arg can be a click event, not an ID
    const styleId = typeof rawStyleId === 'string' ? rawStyleId : (window.__SEO_PAGE__?.template || 'lotus')
    track.builderStarted(styleId)
    setFormData({ ...EMPTY_FORM, template: styleId })
    try { localStorage.removeItem(LS_KEY) } catch {}
    markDraftCookie()
    goToBuilder()
  }

  const continueBuilder = () => goToBuilder()

  const savedName = formData.fullName?.trim() || null

  return (
    <main className="min-h-screen">
      <Suspense fallback={null}>
      {view === 'landing' && theme === 'dark' && (
        <LandingPage
          onStart={startBuilder}
          onContinue={continueBuilder}
          savedName={savedName}
        />
      )}
      {view === 'landing' && theme === 'light' && (
        <LandingPageLight
          onStart={startBuilder}
          onContinue={continueBuilder}
          savedName={savedName}
        />
      )}
      {view === 'landing' && <SeoContent />}
      {view === 'landing' && exitStep !== null && <ExitSurvey lastStep={exitStep} onClose={() => setExitStep(null)} />}
      {view === 'builder' && (
        <BuilderPage
          formData={formData}
          updateForm={updateForm}
          onBack={() => {
            setView('landing')
            window.scrollTo(0, 0)
          }}
          onLeaveEarly={lastStep => setExitStep(lastStep !== null && exitSurveyAvailable() ? lastStep : null)}
        />
      )}
      </Suspense>
    </main>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  )
}
