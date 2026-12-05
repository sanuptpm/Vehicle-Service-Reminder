import { createContext, useContext, useEffect } from 'react'
import { syncReminders } from './notifications.js'
import { useVehicles } from './vehicles.js'

// One live subscription to the user's vehicles, shared by every page
const DataContext = createContext(null)

export function DataProvider({ user, children }) {
  const data = useVehicles(user.uid)

  // Keep phone reminders in step with the data (native only)
  useEffect(() => {
    if (!data.loading) syncReminders(data.vehicles).catch((err) => console.warn('Reminders not scheduled:', err))
  }, [data.loading, data.vehicles])

  return <DataContext.Provider value={{ user, ...data }}>{children}</DataContext.Provider>
}

export const useData = () => useContext(DataContext)
