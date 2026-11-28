import { useEffect } from 'react'
import type { DoseDraft } from './types.ts'
import { doseHref, useRoute } from './routing.ts'
import { knownProductNames } from './storage.ts'
import { useDoseStore } from './useDoseStore.ts'
import { useFocusHeading } from './useFocusHeading.ts'
import { CompareView } from './components/CompareView.tsx'
import { DoseDetail } from './components/DoseDetail.tsx'
import { DoseForm } from './components/DoseForm.tsx'
import { DoseList } from './components/DoseList.tsx'
import { CompareIcon, LogoMark, LogIcon } from './components/icons.tsx'

export default function App() {
  const route = useRoute()
  const store = useDoseStore()
  const products = knownProductNames(store.doses)
  const compareCurrent = route.name === 'compare' || (route.name === 'dose' && route.from === 'compare')

  useEffect(() => {
    const dose = route.name === 'dose' ? store.doses.find((item) => item.id === route.id) : undefined
    const page =
      route.name === 'log'
        ? 'Your doses'
        : route.name === 'new'
          ? 'Log a dose'
          : route.name === 'compare'
            ? 'Compare'
            : (dose?.productName ?? 'Dose')
    document.title = `${page} · MicroStoner`
  }, [route, store.doses])

  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="topbar">
        <div className="brand-bar">
          <div className="shell">
            <a className="brand" href="#/">
              <LogoMark />
              <span>
                <span className="brand-name">MicroStoner</span>
                <span className="brand-sub">On this device</span>
              </span>
            </a>
          </div>
        </div>
        <div className="disclaimer-bar">
          <p className="shell disclaimer" role="note">
            Personal log only. Not medical advice, not a diagnosis, and not a recommendation to use cannabis.
          </p>
        </div>
        {store.storageWarning ? (
          <div className="storage-bar">
            <p className="shell storage-warning" role="alert">
              {store.storageWarning}
            </p>
          </div>
        ) : null}
      </div>
      <main id="content" className="shell page">
        {route.name === 'log' ? (
          <DoseList
            doses={store.doses}
            sampleCount={store.sampleCount}
            onLoadSample={store.loadSample}
            onRemoveSample={store.removeSample}
            onDeleteAll={store.deleteAll}
          />
        ) : null}
        {route.name === 'new' ? (
          <NewDose
            knownProducts={products}
            onSave={(draft) => {
              const dose = store.addDose(draft)
              window.location.hash = doseHref(dose.id)
            }}
          />
        ) : null}
        {route.name === 'dose' ? (
          <DoseDetail
            key={route.id}
            dose={store.doses.find((item) => item.id === route.id) ?? null}
            from={route.from}
            knownProducts={products}
            onUpdate={(draft) => store.updateDose(route.id, draft)}
            onDelete={() => {
              store.deleteDose(route.id)
              window.location.hash = '#/'
            }}
            onAddCheckIn={(draft) => store.addCheckIn(route.id, draft)}
            onUpdateCheckIn={(checkInId, draft) => store.updateCheckIn(route.id, checkInId, draft)}
            onDeleteCheckIn={(checkInId) => store.deleteCheckIn(route.id, checkInId)}
          />
        ) : null}
        {route.name === 'compare' ? <CompareView doses={store.doses} /> : null}
      </main>
      <nav className="tabbar" aria-label="Primary">
        <div className="shell tabbar-inner">
          <a href="#/" aria-current={compareCurrent ? undefined : 'page'}>
            <LogIcon />
            Log
          </a>
          <a href="#/compare" aria-current={compareCurrent ? 'page' : undefined}>
            <CompareIcon />
            Compare
          </a>
        </div>
      </nav>
    </>
  )
}

function NewDose({
  knownProducts,
  onSave,
}: {
  knownProducts: string[]
  onSave: (draft: DoseDraft) => void
}) {
  const headingRef = useFocusHeading<HTMLHeadingElement>()
  return (
    <section className="stack-lg">
      <a className="back" href="#/">
        Back to doses
      </a>
      <div className="page-header">
        <h1 tabIndex={-1} ref={headingRef}>
          Log a dose
        </h1>
        <p className="lede">Product, form, milligrams, and the time you took it.</p>
      </div>
      <DoseForm
        knownProducts={knownProducts}
        submitLabel="Save dose"
        onSave={onSave}
        onCancel={() => {
          window.location.hash = '#/'
        }}
      />
    </section>
  )
}
