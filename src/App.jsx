import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonSpinner,
  IonTabBar,
  IonTabButton,
  IonTabs,
} from '@ionic/react'
import { IonReactRouter } from '@ionic/react-router'
import { Navigate, Route } from 'react-router-dom'
import { carSportOutline, homeOutline, settingsOutline } from 'ionicons/icons'
import SetupNeeded from './components/SetupNeeded.jsx'
import { useAuth } from './lib/auth.js'
import { DataProvider } from './lib/data.jsx'
import { firebaseReady } from './lib/firebase.js'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Settings from './pages/Settings.jsx'
import VehicleDetail from './pages/VehicleDetail.jsx'
import Vehicles from './pages/Vehicles.jsx'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

export default function App() {
  const { user, loading } = useAuth()

  if (!firebaseReady) return <IonApp><SetupNeeded /></IonApp>
  if (loading) return <IonApp><div className="center-screen"><IonSpinner /></div></IonApp>
  if (!user) return <IonApp><Login /></IonApp>

  return (
    <IonApp>
      <DataProvider user={user}>
        <IonReactRouter basename={basename}>
          <IonRouterOutlet>
            <Route path="/tabs/*" element={<Tabs />} />
            <Route path="*" element={<Navigate to="/tabs/home" replace />} />
          </IonRouterOutlet>
        </IonReactRouter>
      </DataProvider>
    </IonApp>
  )
}

function Tabs() {
  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route path="home" element={<Home />} />
        <Route path="vehicles" element={<Vehicles />} />
        <Route path="vehicles/:id" element={<VehicleDetail />} />
        <Route path="settings" element={<Settings />} />
        <Route index element={<Navigate to="home" replace />} />
      </IonRouterOutlet>
      <IonTabBar slot="bottom">
        <IonTabButton tab="home" href="/tabs/home">
          <IonIcon icon={homeOutline} />
          <IonLabel>Home</IonLabel>
        </IonTabButton>
        <IonTabButton tab="vehicles" href="/tabs/vehicles">
          <IonIcon icon={carSportOutline} />
          <IonLabel>Vehicles</IonLabel>
        </IonTabButton>
        <IonTabButton tab="settings" href="/tabs/settings">
          <IonIcon icon={settingsOutline} />
          <IonLabel>Settings</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  )
}
