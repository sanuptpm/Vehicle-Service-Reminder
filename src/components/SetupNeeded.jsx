import { IonContent, IonPage } from '@ionic/react'

export default function SetupNeeded() {
  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div className="center-screen">
          <div className="panel">
            <div className="icon-tile tone-amber">⚙️</div>
            <h1>Firebase is not configured</h1>
            <p>
              Copy <code>.env.example</code> to <code>.env</code>, fill in your Firebase web app settings, then restart{' '}
              <code>npm run dev</code>. The README has the full steps.
            </p>
          </div>
        </div>
      </IonContent>
    </IonPage>
  )
}
