import { useState, useEffect } from 'react';
import { useParkingContext } from '../../context/ParkingContext';
import { getSizeLabel } from '../../utils/parking';
import type { Booking } from '../../types';
import './BookingModal.css';

const DURATION_OPTIONS = [30, 60, 120, 180, 240, 360, 480];

function durLabel(min: number) {
  const h = Math.floor(min / 60), m = min % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}j`;
  return `${h}j${m}m`;
}

interface ConfirmData {
  name: string; vehicleNumber: string;
  vehicleType: Booking['vehicleType']; duration: number; slotId: string;
}

export function BookingModal() {
  const { state, selectSlot, bookSlot } = useParkingContext();
  const [step, setStep]   = useState<'form'|'confirm'|'success'>('form');
  const [confirm, setConfirm] = useState<ConfirmData | null>(null);

  const [name, setName]       = useState('');
  const [plate, setPlate]     = useState('');
  const [vtype, setVtype]     = useState<Booking['vehicleType']>('sedan');
  const [duration, setDur]    = useState(60);
  const [errors, setErrors]   = useState<Record<string,string>>({});

  const slot = state.slots.find(s => s.id === state.selectedSlotId);

  useEffect(() => {
    if (state.selectedSlotId) {
      setStep('form'); setName(''); setPlate('');
      setVtype('sedan'); setDur(60); setErrors({});
    }
  }, [state.selectedSlotId]);

  if (!slot) return null;

  const validate = () => {
    const e: Record<string,string> = {};
    if (!name.trim()) e.name = 'Nama wajib diisi';
    if (!plate.trim()) e.plate = 'Nomor kendaraan wajib diisi';
    else if (!/^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{0,3}$/i.test(plate.trim()))
      e.plate = 'Format tidak valid (cth: B 1234 XYZ)';
    return e;
  };

  const handleNext = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setConfirm({ name, vehicleNumber: plate.toUpperCase(), vehicleType: vtype, duration, slotId: slot.id });
    setStep('confirm');
  };

  const handleConfirm = () => {
    if (!confirm) return;
    bookSlot(confirm.slotId, { name: confirm.name, vehicleNumber: confirm.vehicleNumber, vehicleType: confirm.vehicleType, duration: confirm.duration });
    setStep('success');
  };

  const VEHICLES = [
    { key: 'motorcycle' as const, icon: '🏍️', label: 'Motor' },
    { key: 'sedan'      as const, icon: '🚗', label: 'Sedan' },
    { key: 'suv'        as const, icon: '🚙', label: 'SUV'   },
  ];

  return (
    <div className="modal-overlay" onClick={() => selectSlot(null)}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>

        {step === 'form' && (
          <>
            <div className="mc-header">
              <div>
                <div className="mc-chip">Slot {slot.id}</div>
                <span className="mc-size">{getSizeLabel(slot.size)}</span>
              </div>
              <button className="mc-close" onClick={() => selectSlot(null)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <h2 className="mc-title">Pesan Tempat Parkir</h2>

            <div className="mc-field">
              <label>Nama Pemesan</label>
              <input
                type="text"
                placeholder="Nama lengkap"
                value={name}
                className={errors.name ? 'err' : ''}
                onChange={e => { setName(e.target.value); setErrors(p => ({...p, name:''})); }}
              />
              {errors.name && <span className="ferr">{errors.name}</span>}
            </div>

            <div className="mc-field">
              <label>Nomor Kendaraan</label>
              <input
                type="text"
                placeholder="B 1234 XYZ"
                value={plate}
                className={errors.plate ? 'err' : ''}
                style={{ textTransform: 'uppercase', fontFamily: 'JetBrains Mono, monospace' }}
                onChange={e => { setPlate(e.target.value); setErrors(p => ({...p, plate:''})); }}
              />
              {errors.plate && <span className="ferr">{errors.plate}</span>}
            </div>

            <div className="mc-field">
              <label>Tipe Kendaraan</label>
              <div className="veh-row">
                {VEHICLES.map(v => (
                  <button
                    key={v.key}
                    className={`veh-btn ${vtype === v.key ? 'act' : ''}`}
                    onClick={() => setVtype(v.key)}
                  >
                    <span className="veh-ico">{v.icon}</span>
                    <span>{v.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mc-field">
              <label>Durasi Parkir</label>
              <div className="dur-row">
                {DURATION_OPTIONS.map(d => (
                  <button
                    key={d}
                    className={`dur-btn ${duration === d ? 'act' : ''}`}
                    onClick={() => setDur(d)}
                  >
                    {durLabel(d)}
                  </button>
                ))}
              </div>
            </div>

            <div className="mc-actions">
              <button className="mc-btn-sec" onClick={() => selectSlot(null)}>Batal</button>
              <button className="mc-btn-pri" onClick={handleNext}>Lanjut →</button>
            </div>
          </>
        )}

        {step === 'confirm' && confirm && (
          <>
            <div className="mc-header">
              <div className="mc-chip">Konfirmasi</div>
              <button className="mc-close" onClick={() => setStep('form')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <h2 className="mc-title">Periksa Detail</h2>

            <div className="confirm-list">
              {[
                ['Slot', confirm.slotId],
                ['Ukuran', getSizeLabel(slot.size)],
                ['Nama', confirm.name],
                ['No. Kendaraan', confirm.vehicleNumber],
                ['Tipe', confirm.vehicleType === 'motorcycle' ? 'Motor' : confirm.vehicleType === 'sedan' ? 'Sedan' : 'SUV'],
                ['Durasi', durLabel(confirm.duration)],
              ].map(([l, v]) => (
                <div key={l} className="cf-row">
                  <span className="cf-label">{l}</span>
                  <span className="cf-val">{v}</span>
                </div>
              ))}
            </div>

            <div className="mc-actions">
              <button className="mc-btn-sec" onClick={() => setStep('form')}>← Ubah</button>
              <button className="mc-btn-green" onClick={handleConfirm}>✓ Konfirmasi</button>
            </div>
          </>
        )}

        {step === 'success' && (
          <div className="success-screen">
            <div className="success-ring">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
            <h2>Berhasil Dipesan!</h2>
            <p>Slot <strong>{slot.id}</strong> berhasil dipesan.</p>
            <p className="success-sub">Terlihat di daftar pemesanan aktif.</p>
          </div>
        )}

      </div>
    </div>
  );
}
