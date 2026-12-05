import ReactDOM from 'react-dom/client'
import { LanguageProvider } from '../../src/contexts/LanguageContext.jsx'
import BioTemplate from '../../src/components/BioTemplate'
import { SAMPLE_BY_TEMPLATE } from '../../src/components/LivePreview'
import '../../src/index.css'

const ids = Object.keys(SAMPLE_BY_TEMPLATE)
ReactDOM.createRoot(document.getElementById('root')).render(
  <LanguageProvider>
    {ids.map(id => (
      <div key={id} data-tpl={id} style={{ width: 760, marginBottom: 40 }}>
        <BioTemplate data={{ ...SAMPLE_BY_TEMPLATE[id], template: id }} />
      </div>
    ))}
  </LanguageProvider>,
)
window.__THUMB_IDS__ = ids
