import { getAnalytics, isSupported, logEvent } from 'firebase/analytics'
import { initializeApp } from 'firebase/app'
import { getPerformance } from 'firebase/performance'

// These values identify the project and are public by design: every visitor's
// browser downloads them.
const app = initializeApp({
  apiKey: 'AIzaSyCr_o-v8cWNFSCc_sPOYuiSXGkjMQIsoPY',
  authDomain: 'sudoku-23be6.firebaseapp.com',
  projectId: 'sudoku-23be6',
  storageBucket: 'sudoku-23be6.firebasestorage.app',
  messagingSenderId: '565544654354',
  appId: '1:565544654354:web:64513bad5b4c1c0b62eacb',
  measurementId: 'G-H60S0HSPP0',
})

/** Starts the automatic page load and network request traces. */
export const startPerformance = () => getPerformance(app)

/** Returns a function that sends an event, or null in unsupported browsers. */
export const startAnalytics = async () => {
  if (!(await isSupported())) return null
  const analytics = getAnalytics(app)
  return (name: string, params: Record<string, string | number>) =>
    logEvent(analytics, name, params)
}
