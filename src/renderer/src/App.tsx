export function App() {
  const { electron, chrome } = window.guitarCoach.versions

  return (
    <main className="app">
      <h1>GuitarCoach</h1>
      <p>Аналіз ритму та посадки за відео гри на гітарі.</p>
      <footer>
        Electron {electron} · Chromium {chrome}
      </footer>
    </main>
  )
}
