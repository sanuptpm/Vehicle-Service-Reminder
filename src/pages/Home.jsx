import { useEffect, useState } from 'react'
import {
  IonAvatar,
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react'
import { add, notificationsOutline } from 'ionicons/icons'
import StatusChip from '../components/StatusChip.jsx'
import VehicleFormModal from '../components/VehicleFormModal.jsx'
import { attentionList, vehicleIcon } from '../lib/checks.js'
import { useData } from '../lib/data.jsx'
import { isNative } from '../lib/firebase.js'
import { summarize } from '../lib/summary.js'
import { addVehicle } from '../lib/vehicles.js'

const webNotifications = !isNative && typeof window !== 'undefined' && 'Notification' in window

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default function Home() {
  const { user, vehicles, loading, error } = useData()
  const [adding, setAdding] = useState(false)
  const items = attentionList(vehicles)
  const { counts } = summarize(vehicles)
  const firstName = user.displayName?.split(' ')[0]
  const [permission, setPermission] = useState(webNotifications ? Notification.permission : 'unsupported')

  // Web only: one browser notification per session when something needs attention
  useEffect(() => {
    if (permission !== 'granted' || items.length === 0) return
    if (sessionStorage.getItem('vsr-notified')) return
    sessionStorage.setItem('vsr-notified', '1')
    const overdue = items.filter((i) => i.status.level === 'overdue').length
    new Notification('Vehicle reminders', { body: `${overdue} overdue, ${items.length - overdue} due soon` })
  }, [permission, items.length])

  const tiles = [
    ['Vehicles', vehicles.length, '🚘', 'indigo'],
    ['Overdue', counts.overdue, '⏰', counts.overdue ? 'red' : 'muted'],
    ['Due soon', counts.soon, '📅', counts.soon ? 'amber' : 'muted'],
    ['All good', counts.ok, '✅', 'green'],
  ]

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar>
          <IonTitle>Your garage</IonTitle>
          <IonButtons slot="end">
            {permission === 'default' && (
              <IonButton onClick={async () => setPermission(await Notification.requestPermission())} aria-label="Enable alerts">
                <IonIcon slot="icon-only" icon={notificationsOutline} />
              </IonButton>
            )}
            <IonButton routerLink="/tabs/settings" aria-label="Settings">
              <IonAvatar className="toolbar-avatar">
                {user.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : <span>{firstName?.[0] ?? '?'}</span>}
              </IonAvatar>
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Your garage</IonTitle>
          </IonToolbar>
        </IonHeader>

        <div className="page">
          <p className="greeting">{greeting()}{firstName ? `, ${firstName}` : ''} 👋</p>

          {error && <div className="banner-error">Could not load your vehicles: {error}</div>}

          {loading ? (
            <div className="center-block"><IonSpinner /></div>
          ) : vehicles.length === 0 ? (
            <div className="empty">
              <div className="icon-tile tone-indigo large">🚙</div>
              <h2>No vehicles yet</h2>
              <p>Add your first car or bike to start tracking service, insurance and other reminders.</p>
              <IonButton shape="round" onClick={() => setAdding(true)}>
                <IonIcon slot="start" icon={add} /> Add your first vehicle
              </IonButton>
            </div>
          ) : (
            <>
              <div className="stats">
                {tiles.map(([label, value, icon, tone]) => (
                  <div key={label} className={`stat ${tone === 'muted' ? 'muted' : ''}`}>
                    <div className={`icon-tile tone-${tone}`}>{icon}</div>
                    <div>
                      <strong>{value}</strong>
                      <span>{label}</span>
                    </div>
                  </div>
                ))}
              </div>

              <IonList inset className="card-list">
                <IonListHeader>
                  <IonLabel>
                    Needs attention {items.length > 0 && <span className="count-pill">{items.length}</span>}
                  </IonLabel>
                </IonListHeader>
                {items.length === 0 ? (
                  <IonItem lines="none">
                    <div className="icon-tile tone-green small" slot="start">✅</div>
                    <IonLabel>
                      <h3>All good</h3>
                      <p>Nothing is overdue or due in the next 15 days.</p>
                    </IonLabel>
                  </IonItem>
                ) : (
                  items.map(({ vehicle, def, status }) => (
                    <IonItem key={vehicle.id + def.key} routerLink={`/tabs/vehicles/${vehicle.id}`} detail={false} className={`attention attention-${status.level}`}>
                      <div className={`icon-tile small tone-${status.level === 'overdue' ? 'red' : 'amber'}`} slot="start">{def.icon}</div>
                      <IonLabel>
                        <h3>{def.label}</h3>
                        <p>{vehicleIcon(vehicle.type)} {vehicle.name}</p>
                        <p className="status-text">{status.text}</p>
                      </IonLabel>
                      <StatusChip level={status.level} />
                    </IonItem>
                  ))
                )}
              </IonList>
            </>
          )}
        </div>

        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton onClick={() => setAdding(true)} aria-label="Add vehicle">
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

        <VehicleFormModal isOpen={adding} onSave={(data) => addVehicle(user.uid, data)} onClose={() => setAdding(false)} />
      </IonContent>
    </IonPage>
  )
}
