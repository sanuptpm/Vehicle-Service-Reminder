import { useState } from 'react'
import {
  IonAvatar,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/react'
import { informationCircleOutline, logOutOutline, notificationsOutline } from 'ionicons/icons'
import { logOut } from '../lib/auth.js'
import { useData } from '../lib/data.jsx'
import { isNative } from '../lib/firebase.js'
import { remindersEnabled, setRemindersEnabled, syncReminders } from '../lib/notifications.js'

export default function Settings() {
  const { user, vehicles } = useData()
  const [reminders, setReminders] = useState(remindersEnabled())

  function toggleReminders(on) {
    setReminders(on)
    setRemindersEnabled(on)
    syncReminders(vehicles).catch(() => {})
  }

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar>
          <IonTitle>Settings</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Settings</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonList inset className="card-list">
          <IonItem lines="none">
            <IonAvatar slot="start" className="profile-avatar">
              {user.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : <span>{user.displayName?.[0] ?? '?'}</span>}
            </IonAvatar>
            <IonLabel>
              <h2>{user.displayName}</h2>
              <p>{user.email}</p>
            </IonLabel>
          </IonItem>
        </IonList>

        <IonList inset className="card-list">
          <IonItem lines={isNative ? 'none' : 'full'}>
            <IonIcon icon={notificationsOutline} slot="start" color="primary" />
            {isNative ? (
              <IonToggle checked={reminders} onIonChange={(e) => toggleReminders(e.detail.checked)}>
                <IonLabel>
                  Reminder notifications
                  <p>15 days before, the day before, and on the due date at 9 AM</p>
                </IonLabel>
              </IonToggle>
            ) : (
              <IonLabel className="ion-text-wrap">
                Reminder notifications
                <p>Scheduled reminders work in the Android and iOS app. In the browser you get an alert when you open the app.</p>
              </IonLabel>
            )}
          </IonItem>
        </IonList>

        <IonList inset className="card-list">
          <IonItem>
            <IonIcon icon={informationCircleOutline} slot="start" color="medium" />
            <IonLabel>Vehicles</IonLabel>
            <IonNote slot="end">{vehicles.length}</IonNote>
          </IonItem>
          <IonItem button detail={false} onClick={logOut} lines="none">
            <IonIcon icon={logOutOutline} slot="start" color="danger" />
            <IonLabel color="danger">Sign out</IonLabel>
          </IonItem>
        </IonList>
      </IonContent>
    </IonPage>
  )
}
