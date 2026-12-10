import Navbar from './components/Navbar'
import Footer from './components/Footer'
import MfeOutlet from './MfeOutlet'

function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <MfeOutlet />
      </main>
      <Footer />
    </div>
  )
}

export default App
