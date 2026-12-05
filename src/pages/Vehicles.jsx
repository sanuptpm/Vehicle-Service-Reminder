import { useState } from 'react'
import {
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonAlert,
  useIonToast,
} from '@ionic/react'
import { add, createOutline, trashOutline } from 'ionicons/icons'
import StatusChip from '../components/StatusChip.jsx'
import VehicleFormModal from '../components/VehicleFormModal.jsx'
import { vehicleIcon } from '../lib/checks.js'
import { useData } from '../lib/data.jsx'
import { formatKm } from '../lib/dates.js'
import { summarize } from '../lib/summary.js'
import { addVehicle, deleteVehicle, updateVehicle } from '../lib/vehicles.js'

export default function Vehicles() {
  const { user, vehicles, loading } = useData()
  const [editing, setEditing] = useState(null) // null = closed, {} = new, vehicle = edit
  const [presentAlert] = useIonAlert()
  const [toast] = useIonToast()

  function confirmDelete(vehicle) {
    presentAlert({
      header: `Delete ${vehicle.name}?`,
      message: 'This also deletes all of its history.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            await deleteVehicle(user.uid, vehicle.id)
            toast({ message: `${vehicle.name} deleted`, duration: 1800, position: 'top' })
          },
        },
      ],
    })
  }

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar>
          <IonTitle>My vehicles</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">My vehicles</IonTitle>
          </IonToolbar>
        </IonHeader>

        {loading ? (
          <div className="center-block"><IonSpinner /></div>
        ) : vehicles.length === 0 ? (
          <div className="page empty">
            <div className="icon-tile tone-indigo large">🚙</div>
            <h2>No vehicles yet</h2>
            <p>Tap + to add your first vehicle.</p>
          </div>
        ) : (
          <IonList inset className="card-list">
            {vehicles.map((v) => {
              const { counts, worst } = summarize([v])
              const parts = [counts.overdue && `${counts.overdue} overdue`, counts.soon && `${counts.soon} due soon`].filter(Boolean)
              return (
                <IonItemSliding key={v.id}>
                  <IonItem routerLink={`/tabs/vehicles/${v.id}`} className="vehicle-item">
                    <div className={`vehicle-avatar level-${worst}`} slot="start">{vehicleIcon(v.type)}</div>
                    <IonLabel>
                      <h2>{v.name}</h2>
                      {v.regNo && <span className="plate">{v.regNo}</span>}
                      <p>
                        {v.odometer != null ? formatKm(v.odometer) : 'Odometer not set'}
                        {parts.length > 0 && ` · ${parts.join(', ')}`}
                      </p>
                    </IonLabel>
                    {worst !== 'none' && <StatusChip level={worst} />}
                  </IonItem>
                  <IonItemOptions side="end">
                    <IonItemOption color="medium" onClick={() => setEditing(v)}>
                      <IonIcon slot="icon-only" icon={createOutline} />
                    </IonItemOption>
                    <IonItemOption color="danger" onClick={() => confirmDelete(v)}>
                      <IonIcon slot="icon-only" icon={trashOutline} />
                    </IonItemOption>
                  </IonItemOptions>
                </IonItemSliding>
              )
            })}
          </IonList>
        )}
        {vehicles.length > 0 && <p className="list-hint">Swipe a vehicle left to edit or delete.</p>}

        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton onClick={() => setEditing({})} aria-label="Add vehicle">
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

        <VehicleFormModal
          isOpen={editing !== null}
          vehicle={editing?.id ? editing : undefined}
          onSave={(data) => (editing?.id ? updateVehicle(user.uid, editing.id, data) : addVehicle(user.uid, data))}
          onClose={() => setEditing(null)}
        />
      </IonContent>
    </IonPage>
  )
}
