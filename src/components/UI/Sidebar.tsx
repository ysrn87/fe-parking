import { useParkingContext } from '../../context/ParkingContext';
import { formatDuration, formatTime } from '../../utils/parking';
import { useTimer } from '../../hooks/useTimer';
import type { Booking } from '../../types';
import './Sidebar.css';

/* ── Per-booking countdown chip ── */
function BookingTimer({ booking }: { booking: Booking }) {
  const { seconds, isOvertime, isWarning } = useTimer(
    booking.startTime,
    booking.duration
  );
  const cls = isOvertime ? 'overtime' : isWarning ? 'warning' : 'normal';
  return (
    <span className={`bitem-countdown ${cls}`}>
      {isOvertime ? '⚠ +' : ''}{formatTime(Math.abs(seconds))}
    </span>
  );
}

export function Sidebar() {
  const { state, viewBooking } = useParkingContext();

  const active = state.bookings.filter(b => b.status === 'active');
  const ended  = state.bookings.filter(b => b.status === 'ended');

  // Row availability summary
  const rows = ['A', 'B', 'C'] as const;
  const rowStats = rows.map(row => {
    const slots = state.slots.filter(s => s.row === row);
    const avail = slots.filter(s => s.status === 'available').length;
    return { row, total: slots.length, avail };
  });

  return (
    <div className="sidebar">

      {/* ── Row Overview ── */}
      <div className="sb-section">
        <div className="sb-section-title">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 12h6M12 9v6"/></svg>
          Ringkasan Slot
        </div>
        <div className="row-overview">
          {rowStats.map(({ row, total, avail }) => {
            const pct = Math.round((avail / total) * 100);
            return (
              <div key={row} className="row-ov-item">
                <div className="row-ov-label">
                  <span className="row-ov-tag">Row {row}</span>
                  <span className="row-ov-count">
                    <span className={avail > 0 ? 'avail-num' : 'full-num'}>{avail}</span>
                    <span className="row-ov-sep">/</span>{total}
                  </span>
                </div>
                <div className="row-ov-bar">
                  <div className="row-ov-fill" style={{ width: `${pct}%`, opacity: avail === 0 ? 0.4 : 1 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Active Bookings ── */}
      {active.length > 0 && (
        <div className="sb-section">
          <div className="sb-section-title">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
            Pemesanan Aktif
            <span className="count-badge green">{active.length}</span>
          </div>
          <div className="booking-list">
            {active.map(b => (
              <div
                key={b.id}
                className="bitem"
                onClick={() => viewBooking(b.id)}
              >
                <div className="bitem-slot">{b.slotId}</div>
                <div className="bitem-body">
                  <div className="bitem-name">{b.name}</div>
                  <div className="bitem-meta">
                    <span className="mono">{b.vehicleNumber}</span>
                    <span className="dot-sep" />
                    {formatDuration(b.duration)}
                  </div>
                </div>
                {/* Live countdown */}
                <BookingTimer booking={b} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── History ── */}
      {ended.length > 0 && (
        <div className="sb-section">
          <div className="sb-section-title">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            Riwayat
            <span className="count-badge muted">{ended.length}</span>
          </div>
          <div className="booking-list">
            {ended.slice(-5).reverse().map(b => (
              <div key={b.id} className="bitem ended">
                <div className="bitem-slot muted">{b.slotId}</div>
                <div className="bitem-body">
                  <div className="bitem-name muted">{b.name}</div>
                  <div className="bitem-meta"><span className="mono">{b.vehicleNumber}</span></div>
                </div>
                <svg className="bitem-check-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Empty ── */}
      {state.bookings.length === 0 && (
        <div className="empty-hint">
          <div className="empty-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="3"/>
              <path d="M9 17V8h4a3 3 0 0 1 0 6H9"/>
            </svg>
          </div>
          <p className="empty-title">Belum ada pemesanan</p>
          <p>Klik slot <strong>hijau</strong> di denah untuk memesan</p>
        </div>
      )}
    </div>
  );
}
