import {
  doc,
  getDoc,
  setDoc,
} from 'firebase/firestore/lite'
import { getFirebaseDb } from './firebase.js'
import { getUpcomingDates, toDateKey } from './dates.js'

const SAVE_TIMEOUT_MS = 15_000

function withTimeout(promise, message) {
  let timeoutId

  const timeout = new Promise((_, reject) => {
    timeoutId = window.setTimeout(() => {
      reject(new Error(message))
    }, SAVE_TIMEOUT_MS)
  })

  return Promise.race([promise, timeout]).finally(() => {
    window.clearTimeout(timeoutId)
  })
}

export async function fetchAvailabilityForDates(dates) {
  const keys = dates.map(toDateKey)
  const results = {}

  await Promise.all(
    keys.map(async (key) => {
      const snap = await getDoc(doc(getFirebaseDb(), 'availability', key))
      results[key] = snap.exists() ? snap.data() : null
    }),
  )

  return results
}

export async function fetchUpcomingAvailability(days = 14) {
  const dates = getUpcomingDates(days)
  const data = await fetchAvailabilityForDates(dates)
  return dates.map((date) => ({
    date,
    key: toDateKey(date),
    schedule: data[toDateKey(date)],
  }))
}

export async function saveAvailability(dateKey, payload) {
  await withTimeout(
    setDoc(doc(getFirebaseDb(), 'availability', dateKey), {
      date: dateKey,
      ...payload,
      updatedAt: new Date().toISOString(),
    }),
    'Saving is taking too long. Please check your internet connection and Firebase Firestore setup.',
  )
}

export async function fetchAvailabilityByKey(dateKey) {
  const snap = await getDoc(doc(getFirebaseDb(), 'availability', dateKey))
  return snap.exists() ? snap.data() : null
}
