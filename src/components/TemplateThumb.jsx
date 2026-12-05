// Small picture of a design, pre-rendered from its sample biodata by `npm run thumbs`
// (public/template-thumbs/<id>-160|320.webp, ~3–8 KB each). Use it for every small preview:
// drawing the live <LivePreview> 19 times (≈250 elements + a photo each) was slow on phones.
// Large previews (gallery main pane, the user's own biodata) still render live.
const BASE = `${import.meta.env.BASE_URL}template-thumbs/`

export default function TemplateThumb({ template, width, height, eager = false }) {
  return (
    <img
      src={`${BASE}${template}-${width > 96 ? 320 : 160}.webp`}
      srcSet={`${BASE}${template}-160.webp 160w, ${BASE}${template}-320.webp 320w`}
      sizes={`${width}px`}
      width={width} height={height}
      loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false}
      alt=""
      style={{ display: 'block', width, height, objectFit: 'cover', objectPosition: 'top', background: '#fff' }}
    />
  )
}
