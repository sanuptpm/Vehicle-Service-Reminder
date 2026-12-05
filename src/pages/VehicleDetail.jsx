import { useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonProgressBar,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonAlert,
  useIonRouter,
  useIonToast,
} from '@ionic/react'
import { createOutline, speedometerOutline, trashOutline } from 'ionicons/icons'
import RecordCheckModal from '../components/RecordCheckModal.jsx'
import StatusChip, { LEVEL_COLOR } from '../components/StatusChip.jsx'
import VehicleFormModal from '../components/VehicleFormModal.jsx'
import { CHECK_BY_KEY, CHECKS, checkProgress, checkStatus, vehicleIcon } from '../lib/checks.js'
import { useData } from '../lib/data.jsx'
import { formatDate, formatKm } from '../lib/dates.js'
import { summarize } from '../lib/summary.js'
import { deleteVehicle, recordCheck, updateVehicle, useHistory } from '../lib/vehicles.js'

export default function VehicleDetail() {
  const { id } = useParams()
  const { user, vehicles, loading } = useData()
  const vehicle = vehicles.find((v) => v.id === id)

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/vehicles" text="" />
          </IonButtons>
          <IonTitle>{vehicle?.name ?? 'Vehicle'}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        {vehicle ? (
          <Detail uid={user.uid} vehicle={vehicle} />
        ) : loading ? (
          <div className="center-block"><IonSpinner /></div>
        ) : (
          <div className="page empty">
            <h2>Vehicle not found</h2>
            <p>It may have been deleted.</p>
            <IonButton routerLink="/tabs/vehicles" routerDirection="back">Back to vehicles</IonButton>
          </div>
        )}
      </IonContent>
    </IonPage>
  )
}

function Detail({ uid, vehicle }) {
  const [tab, setTab] = useState('checks')
  const [recording, setRecording] = useState(null)
  const [editing, setEditing] = useState(false)
  const [presentAlert] = useIonAlert()
  const [toast] = useIonToast()
  const router = useIonRouter()
  const { worst } = summarize([vehicle])

  function updateOdometer() {
    presentAlert({
      header: 'Update odometer',
      inputs: [{ name: 'km', type: 'number', min: 0, placeholder: 'Kilometres', value: vehicle.odometer ?? '' }],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Save',
          handler: ({ km }) => {
            if (km === '' || km == null) return
            const value = Number(km)
            const lastKm = Math.max(0, ...CHECKS.map((d) => vehicle.checks?.[d.key]?.lastKm ?? 0))
            if (value < lastKm) {
              toast({ message: `Reading is lower than the last recorded ${lastKm.toLocaleString()} km`, duration: 2500, color: 'warning', position: 'top' })
              return false
            }
            updateVehicle(uid, vehicle.id, { odometer: value })
          },
        },
      ],
    })
  }

  function confirmDelete() {
    presentAlert({
      header: `Delete ${vehicle.name}?`,
      message: 'This also deletes all of its history.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            router.push('/tabs/vehicles', 'back')
            await deleteVehicle(uid, vehicle.id)
          },
        },
      ],
    })
  }

  return (
    <>
      <div className={`hero level-${worst}`}>
        <div className="hero-icon">{vehicleIcon(vehicle.type)}</div>
        <div className="hero-text">
          <h1>{vehicle.name}</h1>
          {vehicle.regNo && <span className="plate">{vehicle.regNo}</span>}
        </div>
        <div className="hero-actions">
          <IonButton fill="clear" size="small" color="medium" onClick={() => setEditing(true)} aria-label="Edit vehicle">
            <IonIcon slot="icon-only" icon={createOutline} />
          </IonButton>
          <IonButton fill="clear" size="small" color="danger" onClick={confirmDelete} aria-label="Delete vehicle">
            <IonIcon slot="icon-only" icon={trashOutline} />
          </IonButton>
        </div>
        <button className="odometer-pill" onClick={updateOdometer}>
          <IonIcon icon={speedometerOutline} />
          <strong>{vehicle.odometer != null ? formatKm(vehicle.odometer) : 'Odometer not set'}</strong>
          <span>Update</span>
        </button>
      </div>

      <div className="page">
        <IonSegment value={tab} onIonChange={(e) => setTab(e.detail.value)}>
          <IonSegmentButton value="checks"><IonLabel>Checks</IonLabel></IonSegmentButton>
          <IonSegmentButton value="history"><IonLabel>History</IonLabel></IonSegmentButton>
        </IonSegment>
      </div>

      {tab === 'checks' ? (
        <IonList inset className="card-list">
          {CHECKS.map((def) => {
            const check = vehicle.checks?.[def.key]
            const status = checkStatus(check, vehicle.odometer)
            const progress = checkProgress(check, vehicle.odometer)
            const urgent = status.level === 'overdue' || status.level === 'soon'
            return (
              <IonItem key={def.key} className="check-item" lines="full">
                <IonLabel className="ion-text-wrap">
                  <div className="check-title">
                    <span>{def.icon} {def.label}</span>
                    <StatusChip level={status.level} />
                  </div>
                  <p>
                    {check ? (
                      <>
                        {def.expiry ? 'Valid until' : 'Next'} <strong>{formatDate(check.dueDate)}</strong>
                        {check.dueKm != null && ` or ${formatKm(check.dueKm)}`}
                        {status.text && ` · ${status.text}`}
                      </>
                    ) : (
                      status.text
                    )}
                  </p>
                  {progress != null && <IonProgressBar value={Math.max(0.03, progress)} color={LEVEL_COLOR[status.level]} className="check-progress" />}
                  {check?.lastDate && (
                    <p className="check-last">
                      Last {def.expiry ? 'renewed' : 'done'} {formatDate(check.lastDate)}
                      {check.lastKm != null && ` at ${formatKm(check.lastKm)}`}
                    </p>
                  )}
                </IonLabel>
                <IonButton slot="end" size="small" shape="round" fill={urgent ? 'solid' : 'outline'} onClick={() => setRecording(def)}>
                  {def.expiry ? 'Renewed' : 'Done'}
                </IonButton>
              </IonItem>
            )
          })}
        </IonList>
      ) : (
        <History uid={uid} vehicleId={vehicle.id} />
      )}

      {recording && (
        <RecordCheckModal
          vehicle={vehicle}
          def={recording}
          onSave={async (data) => {
            await recordCheck(uid, vehicle, recording.key, data)
            toast({ message: `${recording.label} saved`, duration: 1500, position: 'top', color: 'success' })
          }}
          onClose={() => setRecording(null)}
        />
      )}
      <VehicleFormModal isOpen={editing} vehicle={vehicle} onSave={(data) => updateVehicle(uid, vehicle.id, data)} onClose={() => setEditing(false)} />
    </>
  )
}

function History({ uid, vehicleId }) {
  const entries = useHistory(uid, vehicleId)
  if (entries === null) return <div className="center-block"><IonSpinner /></div>
  if (entries.length === 0) return <p className="list-hint">No history yet. Tap "Done" on a check to start.</p>

  const total = entries.reduce((sum, e) => sum + (e.cost ?? 0), 0)
  return (
    <>
      <IonList inset className="card-list">
        {entries.map((e) => {
          const def = CHECK_BY_KEY[e.check]
          return (
            <IonItem key={e.id} lines="full">
              <div className="icon-tile small tone-indigo" slot="start">{def?.icon ?? '•'}</div>
              <IonLabel className="ion-text-wrap">
                <h3>{def?.label ?? e.check}</h3>
                <p>
                  {formatDate(e.date)}
                  {e.km != null && ` · ${e.km.toLocaleString()} km`}
                </p>
                {e.note && <p className="history-note">{e.note}</p>}
              </IonLabel>
              {e.cost != null && <span className="cost" slot="end">₹{e.cost.toLocaleString()}</span>}
            </IonItem>
          )
        })}
      </IonList>
      {total > 0 && (
        <div className="total">
          <span>Total spent</span>
          <strong>₹{total.toLocaleString()}</strong>
        </div>
      )}
    </>
  )
}
