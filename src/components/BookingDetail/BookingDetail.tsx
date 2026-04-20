import { useParkingContext } from '../../context/ParkingContext';
import { useTimer } from '../../hooks/useTimer';
import { formatTime, formatDuration, getSizeLabel } from '../../utils/parking';
import './BookingDetail.css';

export function BookingDetail() {
  const { state, endSession, dispatch } = useParkingContext();
  const booking = state.bookings.find(b => b.id === state.activeBookingId);
  const slot    = booking ? state.slots.find(s => s.id === booking.slotId) : null;

  const { seconds, isOvertime, isWarning } = useTimer(
    booking?.startTime ?? null,
    booking?.duration  ?? null
  );

  if (!booking || !slot) return null;

  const started   = new Date(booking.startTime);
  const endsAt    = new Date(started.getTime() + booking.duration * 60000);
  const timerMod  = isOvertime ? 'overtime' : isWarning ? 'warning' : 'normal';
  const barPct    = isOvertime ? 100 : Math.round(Math.max(0, (seconds / (booking.duration * 60)) * 100));

  return (
    <div className="detail-panel">

      {/* Top bar */}
      <div className="dp-topbar">
        <button
          className="dp-back"
          onClick={() => dispatch({ type: 'SET_VIEW', payload: 'map' })}
        >
          ← Kembali
        </button>
        <span className={`dp-status ${booking.status}`}>
          {booking.status === 'active' ? '● Aktif' : '○ Selesai'}
        </span>
      </div>

      {/* Slot hero */}
      <div className="dp-hero">
        <div className="dp-slot-id">{slot.id}</div>
        <div className="dp-slot-meta">{getSizeLabel(slot.size)} · Row {slot.row}</div>
      </div>

      {/* Timer */}
      {booking.status === 'active' && (
        <div className={`dp-timer ${timerMod}`}>
          <div className="dp-timer-label">
            {isOvertime ? '⚠ OVERTIME' : isWarning ? '⚡ HAMPIR SELESAI' : '⏱ SISA WAKTU'}
          </div>
          <div className="dp-timer-val">{formatTime(seconds)}</div>
          <div className="dp-timer-bar">
            <div className="dp-timer-fill" style={{ width: `${barPct}%` }} />
          </div>
        </div>
      )}

      {booking.status === 'ended' && (
        <div className="dp-ended">
          <span className="dp-ended-icon">✓</span>
          Sesi parkir telah selesai
        </div>
      )}

      {/* Detail grid */}
      <div className="dp-grid">
        <div className="dp-cell">
          <span className="dp-cell-label">Pemesan</span>
          <span className="dp-cell-val">{booking.name}</span>
        </div>
        <div className="dp-cell">
          <span className="dp-cell-label">No. Kendaraan</span>
          <span className="dp-cell-val mono">{booking.vehicleNumber}</span>
        </div>
        <div className="dp-cell">
          <span className="dp-cell-label">Tipe</span>
          <span className="dp-cell-val">
            {booking.vehicleType === 'motorcycle' ? '🏍️ Motor'
             : booking.vehicleType === 'sedan' ? '🚗 Sedan' : '🚙 SUV'}
          </span>
        </div>
        <div className="dp-cell">
          <span className="dp-cell-label">Durasi</span>
          <span className="dp-cell-val mono">{formatDuration(booking.duration)}</span>
        </div>
        <div className="dp-cell wide">
          <span className="dp-cell-label">Mulai Parkir</span>
          <span className="dp-cell-val mono">
            {started.toLocaleDateString('id-ID', { weekday:'short', day:'numeric', month:'short', year:'numeric' })}
            &ensp;
            {started.toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit', second:'2-digit' })}
          </span>
        </div>
        <div className="dp-cell wide">
          <span className="dp-cell-label">Berakhir Pukul</span>
          <span className={`dp-cell-val mono ${isOvertime ? 'red' : ''}`}>
            {endsAt.toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' })}
          </span>
        </div>
      </div>

      {booking.status === 'active' && (
        <button className="dp-end-btn" onClick={() => endSession(booking.id)}>
          ⏹&ensp;Akhiri Sesi Parkir
        </button>
      )}
    </div>
  );
}
