import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface TutorialState {
  /** When true, show the "add property" tutorial on the Eiendommer tab regardless of property count (for testing). */
  forceShowPropertyTutorial: boolean
  setForceShowPropertyTutorial: (v: boolean) => void
  /** Set when user has clicked Calendar tab; don't show calendar tutorial again. */
  calendarTutorialDismissed: boolean
  setCalendarTutorialDismissed: (v: boolean) => void
  /** When true, show calendar tutorial regardless (for testing). */
  forceShowCalendarTutorial: boolean
  setForceShowCalendarTutorial: (v: boolean) => void
}

export const useTutorialStore = create<TutorialState>()(
  persist(
    (set) => ({
      forceShowPropertyTutorial: false,
      setForceShowPropertyTutorial: (v) => set({ forceShowPropertyTutorial: v }),
      calendarTutorialDismissed: false,
      setCalendarTutorialDismissed: (v) => set({ calendarTutorialDismissed: v }),
      forceShowCalendarTutorial: false,
      setForceShowCalendarTutorial: (v) => set({ forceShowCalendarTutorial: v }),
    }),
    { name: 'pms-tutorial' }
  )
)
