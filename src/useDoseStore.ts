import { useCallback, useEffect, useRef, useState } from 'react'
import { buildSampleDoses } from './sampleData.ts'
import { loadDoses, saveDoses, storageAvailable, STORAGE_KEY } from './storage.ts'
import type { CheckInDraft, Dose, DoseDraft } from './types.ts'
import { createId } from './format.ts'

const blockedMessage = 'Saving is blocked in this browser. A refresh will clear what you entered.'

export function useDoseStore() {
  const [doses, setDoses] = useState<Dose[]>(() => loadDoses())
  const [storageWarning, setStorageWarning] = useState<string | null>(() =>
    storageAvailable() ? null : blockedMessage,
  )
  const dosesRef = useRef(doses)

  const commit = useCallback((next: Dose[]) => {
    dosesRef.current = next
    setDoses(next)
    setStorageWarning(saveDoses(next) ? null : blockedMessage)
  }, [])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== STORAGE_KEY) return
      const next = loadDoses()
      dosesRef.current = next
      setDoses(next)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const addDose = useCallback(
    (draft: DoseDraft): Dose => {
      const dose: Dose = { ...draft, id: createId(), checkIns: [] }
      commit([dose, ...dosesRef.current])
      return dose
    },
    [commit],
  )

  const updateDose = useCallback(
    (id: string, draft: DoseDraft) => {
      commit(
        dosesRef.current.map((dose) => (dose.id === id ? { ...dose, ...draft, checkIns: dose.checkIns, sample: dose.sample } : dose)),
      )
    },
    [commit],
  )

  const deleteDose = useCallback(
    (id: string) => {
      commit(dosesRef.current.filter((dose) => dose.id !== id))
    },
    [commit],
  )

  const addCheckIn = useCallback(
    (doseId: string, draft: CheckInDraft): string => {
      const id = createId()
      commit(
        dosesRef.current.map((dose) =>
          dose.id === doseId ? { ...dose, checkIns: [...dose.checkIns, { ...draft, id }] } : dose,
        ),
      )
      return id
    },
    [commit],
  )

  const updateCheckIn = useCallback(
    (doseId: string, checkInId: string, draft: CheckInDraft) => {
      commit(
        dosesRef.current.map((dose) =>
          dose.id === doseId
            ? {
                ...dose,
                checkIns: dose.checkIns.map((checkIn) =>
                  checkIn.id === checkInId ? { ...checkIn, ...draft } : checkIn,
                ),
              }
            : dose,
        ),
      )
    },
    [commit],
  )

  const deleteCheckIn = useCallback(
    (doseId: string, checkInId: string) => {
      commit(
        dosesRef.current.map((dose) =>
          dose.id === doseId
            ? { ...dose, checkIns: dose.checkIns.filter((checkIn) => checkIn.id !== checkInId) }
            : dose,
        ),
      )
    },
    [commit],
  )

  const loadSample = useCallback((): 'added' | 'already' => {
    const existing = new Set(dosesRef.current.map((dose) => dose.id))
    const extras = buildSampleDoses().filter((dose) => !existing.has(dose.id))
    if (extras.length === 0) return 'already'
    commit([...extras, ...dosesRef.current])
    return 'added'
  }, [commit])

  const removeSample = useCallback(() => {
    commit(dosesRef.current.filter((dose) => !dose.sample))
  }, [commit])

  const deleteAll = useCallback(() => {
    commit([])
  }, [commit])

  const sampleCount = doses.filter((dose) => dose.sample).length

  return {
    doses,
    storageWarning,
    sampleCount,
    addDose,
    updateDose,
    deleteDose,
    addCheckIn,
    updateCheckIn,
    deleteCheckIn,
    loadSample,
    removeSample,
    deleteAll,
  }
}
