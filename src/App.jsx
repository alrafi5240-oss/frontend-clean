import TopBar from './components/TopBar.jsx'
import BalanceCard from './components/BalanceCard.jsx'
import QuickServices from './components/QuickServices.jsx'
import PromoBanner from './components/PromoBanner.jsx'
import Transactions from './components/Transactions.jsx'
import Footer from './components/Footer.jsx'
import BottomNav from './components/BottomNav.jsx'

// App shell — owns the vertical spacing rhythm (consistent gap stack) and
// the ambient mesh background. Components stay presentational and isolated.
export default function App() {
  return (
    <div className="relative min-h-screen bg-ink-50 bg-mesh">
      <TopBar />

      <main className="space-y-5 pt-5">
        <BalanceCard />
        <QuickServices />
        <PromoBanner />
        <Transactions />
      </main>

      <Footer />
      <BottomNav />
    </div>
  )
}
