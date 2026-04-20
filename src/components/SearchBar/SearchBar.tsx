import { useParkingContext } from '../../context/ParkingContext';
import type { SlotSize, SlotStatus } from '../../types';
import './SearchBar.css';

export function SearchBar() {
  const { state, dispatch } = useParkingContext();

  return (
    <div className="searchbar">
      {/* Search input */}
      <div className="sb-input-wrap">
        <svg className="sb-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input
          type="text"
          className="sb-input"
          placeholder="Cari slot…"
          value={state.searchQuery}
          onChange={e => dispatch({ type: 'SET_SEARCH', payload: e.target.value })}
        />
        {state.searchQuery && (
          <button className="sb-clear" onClick={() => dispatch({ type: 'SET_SEARCH', payload: '' })}>✕</button>
        )}
      </div>

      {/* Filters */}
      <div className="sb-filters">
        <div className="filter-grp">
          {(['all','small','medium','large'] as const).map(s => (
            <button
              key={s}
              className={`fpill ${state.filterSize === s ? 'act' : ''}`}
              onClick={() => dispatch({ type: 'SET_FILTER_SIZE', payload: s as SlotSize | 'all' })}
            >
              {s === 'all' ? 'Semua' : s === 'small' ? 'S' : s === 'medium' ? 'M' : 'L'}
            </button>
          ))}
        </div>
        <div className="filter-grp">
          {([
            { key: 'all',       label: 'Semua' },
            { key: 'available', label: 'Kosong' },
            { key: 'occupied',  label: 'Terisi' },
          ] as const).map(({ key, label }) => (
            <button
              key={key}
              className={`fpill status-${key} ${state.filterStatus === key ? 'act' : ''}`}
              onClick={() => dispatch({ type: 'SET_FILTER_STATUS', payload: key as SlotStatus | 'all' })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
