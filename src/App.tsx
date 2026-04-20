import { ParkingProvider, useParkingContext } from './context/ParkingContext';
import { ParkingMap } from './components/ParkingMap/ParkingMap';
import { BookingModal } from './components/BookingModal/BookingModal';
import { BookingDetail } from './components/BookingDetail/BookingDetail';
import { Sidebar } from './components/UI/Sidebar';
import { ThemeToggle } from './components/UI/ThemeToggle';
import { useTheme } from './hooks/useTheme';
import './App.css';

function AppContent() {
  const { state } = useParkingContext();
  const { theme, toggle } = useTheme();
  const showModal = state.selectedSlotId !== null && state.view !== 'detail';

  return (
    <div className="app-root">
      {/* ── Full-width header ── */}
      <header className="app-header">
        <div className="header-brand">
          <div className="brand-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="3"/>
              <path d="M9 17V8h4a3 3 0 0 1 0 6H9"/>
            </svg>
          </div>
          <div>
            <div className="brand-name">ParkSmart</div>
            <div className="brand-sub">Manajemen Parkiran</div>
          </div>
        </div>

        <div className="header-live">
          <span className="live-dot-hdr" />
          <span className="live-text-hdr">Live</span>
        </div>

        <div className="header-toggle">
          <ThemeToggle theme={theme} onToggle={toggle} />
        </div>
      </header>

      {/* ── Main body: map + sidebar ── */}
      <div className="app-body">
        <main className="map-pane">
          <ParkingMap />
        </main>

        <aside className="side-pane">
          <div className="side-content">
            {state.view === 'detail' ? <BookingDetail /> : <Sidebar />}
          </div>
        </aside>
      </div>

      {showModal && <BookingModal />}
    </div>
  );
}

export default function App() {
  return (
    <ParkingProvider>
      <AppContent />
    </ParkingProvider>
  );
}
