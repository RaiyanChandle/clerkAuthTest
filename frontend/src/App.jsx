import { SignInButton, SignUpButton, Show, UserButton } from "@clerk/react"
import NotesManager from "./components/NotesManager.jsx"

function App() {

  return (
    <>
      <header>
        <Show when="signed-out">
          <p>Please sign in to view your notes.</p>
          <SignInButton />
          <SignUpButton />
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </header>

      <main>
        <Show when="signed-in">
          <NotesManager />
        </Show>
      </main>
    </>
  )
}

export default App
