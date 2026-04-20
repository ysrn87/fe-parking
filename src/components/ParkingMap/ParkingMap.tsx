import { useRef, useEffect, useState, useCallback } from 'react';
import { Stage, Layer, Rect, Text, Group, Line } from 'react-konva';
import { useParkingContext } from '../../context/ParkingContext';
import { SearchBar } from '../SearchBar/SearchBar';
import type { ParkingSlot } from '../../types';
import { SLOT_DIMENSIONS } from '../../utils/parking';
import './ParkingMap.css';

const SLOT_W           = SLOT_DIMENSIONS.width;
const SLOT_H           = SLOT_DIMENSIONS.height;
const SLOT_GAP         = 10;
const AISLE_W          = 55;
const START_X          = 16;
const START_Y          = 28;
const ROW_LABEL_H      = 18;
const ENTRANCE_H       = 34;
const MAX_SLOTS_IN_COL = 5;
const SCROLL_STEP      = 120;
// Minimum pixel movement before we decide the user is scrolling (not tapping)
const SCROLL_THRESHOLD = 6;

export const CANVAS_W = START_X * 2 + 3 * SLOT_W + 2 * AISLE_W;
export const CANVAS_H =
  ROW_LABEL_H + START_Y +
  MAX_SLOTS_IN_COL * (SLOT_H + SLOT_GAP) - SLOT_GAP +
  ENTRANCE_H + 8;

function getColors(isDark: boolean) {
  return {
    available:    isDark ? '#10b981' : '#059669',
    availableHov: isDark ? '#34d399' : '#10b981',
    occupied:     isDark ? '#f43f5e' : '#e11d48',
    selected:     isDark ? '#f59e0b' : '#d97706',
    dimmed:       isDark ? '#1d2b3f' : '#e4eaf3',
    bg:           isDark ? '#0e1623' : '#f4f7fb',
    slotBg:       isDark ? '#162031' : '#ffffff',
    text:         isDark ? '#eef2f7' : '#111827',
    muted:        isDark ? '#3f5570' : '#94a3b8',
    aisle:        isDark ? '#080d17' : '#e4eaf3',
    entrance:     isDark ? '#f59e0b' : '#d97706',
    aisleStripe:  isDark ? '#162031' : '#d1dae8',
  };
}

const SIZE_LABEL: Record<string, string> = { small: 'S', medium: 'M', large: 'L' };

interface SlotProps {
  slot: ParkingSlot;
  isSelected: boolean;
  isDimmed: boolean;
  onTap: () => void;
  isScrollingRef: React.MutableRefObject<boolean>;
  C: ReturnType<typeof getColors>;
}

function SlotShape({ slot, isSelected, isDimmed, onTap, isScrollingRef, C }: SlotProps) {
  const [hovered, setHovered] = useState(false);

  const accent = isDimmed      ? C.dimmed
    : isSelected               ? C.selected
    : hovered && slot.status === 'available' ? C.availableHov
    : slot.status === 'available'            ? C.available
    : C.occupied;

  const handleTap = () => {
    // If the user was scrolling, ignore the tap
    if (isScrollingRef.current) return;
    onTap();
  };

  return (
    <Group
      x={slot.x} y={slot.y}
      opacity={isDimmed ? 0.3 : 1}
      onClick={handleTap}
      onTap={handleTap}
      onMouseEnter={e => {
        setHovered(true);
        const s = e.target.getStage();
        if (s) s.container().style.cursor = slot.status === 'available' ? 'pointer' : 'not-allowed';
      }}
      onMouseLeave={e => {
        setHovered(false);
        const s = e.target.getStage();
        if (s) s.container().style.cursor = 'default';
      }}
    >
      <Rect width={SLOT_W} height={SLOT_H} fill={C.slotBg} cornerRadius={10} />
      <Rect width={SLOT_W} height={5} fill={accent} cornerRadius={[10,10,0,0]} />
      <Text text={slot.id} x={0} y={13} width={SLOT_W} align="center"
        fontSize={16} fontStyle="bold" fill={C.text} fontFamily="'JetBrains Mono',monospace" />
      <Rect x={SLOT_W/2-11} y={36} width={22} height={18} fill={accent} cornerRadius={4} opacity={0.18} />
      <Text text={SIZE_LABEL[slot.size]} x={SLOT_W/2-11} y={38} width={22} align="center"
        fontSize={11} fontStyle="bold" fill={accent} fontFamily="'JetBrains Mono',monospace" />
      <Text
        text={slot.status === 'available' ? 'KOSONG' : 'TERISI'}
        x={0} y={63} width={SLOT_W} align="center"
        fontSize={8} fontStyle="bold" fill={accent} letterSpacing={1.2} />
      {isSelected && (
        <Rect x={-3} y={-3} width={SLOT_W+6} height={SLOT_H+6}
          fill="transparent" stroke={C.selected} strokeWidth={2}
          cornerRadius={12} dash={[5,4]} />
      )}
    </Group>
  );
}

export function ParkingMap() {
  const { state, selectSlot, filteredSlots } = useParkingContext();

  const scrollRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(CANVAS_W);
  const [isDark, setIsDark] = useState(
    document.documentElement.getAttribute('data-theme') !== 'light'
  );
  const [canScrollLeft,  setCanScrollLeft]  = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Touch scroll state — stored in refs so handlers don't go stale
  const touchOrigin    = useRef({ x: 0, y: 0, scrollTop: 0, scrollLeft: 0 });
  const isScrollingRef = useRef(false);   // shared with SlotShape to suppress tap

  const C           = getColors(isDark);
  const filteredIds = new Set(filteredSlots.map(s => s.id));
  const hasFilter   = !!(state.searchQuery || state.filterSize !== 'all' || state.filterStatus !== 'all');

  // ── Scroll indicators ──────────────────────────────────────────────────────
  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  // ── Resize observer ────────────────────────────────────────────────────────
  useEffect(() => {
    const update = () => {
      if (scrollRef.current) {
        setStageWidth(Math.max(CANVAS_W, scrollRef.current.clientWidth));
        updateScrollState();
      }
    };
    update();
    const ro = new ResizeObserver(update);
    if (scrollRef.current) ro.observe(scrollRef.current);
    return () => ro.disconnect();
  }, [updateScrollState]);

  // ── Theme observer ─────────────────────────────────────────────────────────
  useEffect(() => {
    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.getAttribute('data-theme') !== 'light');
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  // ── Native touch scroll on the wrapper div ─────────────────────────────────
  // We add listeners directly to the DOM (passive: true, capture: true) so they
  // run BEFORE Konva's non-passive canvas listeners and can drive scroll
  // independently — Konva can still call preventDefault() but our handler
  // already moved the scrollTop/scrollLeft imperatively.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      touchOrigin.current = {
        x:          t.clientX,
        y:          t.clientY,
        scrollTop:  el.scrollTop,
        scrollLeft: el.scrollLeft,
      };
      isScrollingRef.current = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      const t   = e.touches[0];
      const dx  = touchOrigin.current.x - t.clientX;
      const dy  = touchOrigin.current.y - t.clientY;

      if (Math.abs(dx) > SCROLL_THRESHOLD || Math.abs(dy) > SCROLL_THRESHOLD) {
        isScrollingRef.current = true;
        el.scrollLeft = touchOrigin.current.scrollLeft + dx;
        el.scrollTop  = touchOrigin.current.scrollTop  + dy;
        updateScrollState();
      }
    };

    const onTouchEnd = () => {
      // Keep isScrolling true briefly so onTap (which fires after touchend) is suppressed
      setTimeout(() => { isScrollingRef.current = false; }, 50);
    };

    // capture: true  → runs before Konva's bubble-phase handlers
    // passive: true  → no performance warning; we drive scroll imperatively
    el.addEventListener('touchstart', onTouchStart, { passive: true, capture: true });
    el.addEventListener('touchmove',  onTouchMove,  { passive: true, capture: true });
    el.addEventListener('touchend',   onTouchEnd,   { passive: true, capture: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart, { capture: true } as EventListenerOptions);
      el.removeEventListener('touchmove',  onTouchMove,  { capture: true } as EventListenerOptions);
      el.removeEventListener('touchend',   onTouchEnd,   { capture: true } as EventListenerOptions);
    };
  }, [updateScrollState]);

  // ── Arrow button scroll ────────────────────────────────────────────────────
  const scrollBy = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: dir === 'right' ? SCROLL_STEP : -SCROLL_STEP, behavior: 'smooth' });
  };

  const rowXPositions: Record<string, number> = {};
  state.slots.forEach(s => { rowXPositions[s.row] = s.x; });
  const aisleXPositions = [START_X + SLOT_W, START_X + SLOT_W + AISLE_W + SLOT_W];

  // Calculate stats
  const total    = state.slots.length;
  const occupied = state.slots.filter(s => s.status === 'occupied').length;
  const available = total - occupied;
  const pct = Math.round((occupied / total) * 100);

  return (
    <div className="parking-map-container">
      {/* Status Section */}
      <div className="map-status-section">
        <div className="map-status-header">
          <div className="status-title">
            <span className="live-dot" />
            Status Parkiran
          </div>
        </div>
        
        <div className="stats-row">
          <div className="stat-card available">
            <div className="stat-num">{available}</div>
            <div className="stat-label">Tersedia</div>
          </div>
          <div className="stat-card occupied">
            <div className="stat-num">{occupied}</div>
            <div className="stat-label">Terisi</div>
          </div>
          <div className="stat-card total">
            <div className="stat-num">{total}</div>
            <div className="stat-label">Total</div>
          </div>
        </div>

        <div className="occ-bar-container">
          <div className="occ-bar-track">
            <div className="occ-bar-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="occ-bar-pct">{pct}%</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="map-search-section">
        <SearchBar />
      </div>

      {/* Legend */}
      <div className="map-legend">
        {[
          { label: 'Tersedia', color: C.available },
          { label: 'Terisi',   color: C.occupied  },
          { label: 'Dipilih',  color: C.selected  },
        ].map(({ label, color }) => (
          <span key={label} className="leg-item" style={{ '--c': color } as React.CSSProperties}>
            <span className="leg-dot" />{label}
          </span>
        ))}
        <span className="leg-sep" />
        <span className="leg-sizes">
          <span className="sz-chip">S</span>Motor
          <span className="sz-chip">M</span>Sedan
          <span className="sz-chip">L</span>SUV
        </span>
      </div>

      {/* Scroll wrapper + arrows + fade edges */}
      <div className="map-scroll-wrapper">

        <div className={`map-fade-left  ${canScrollLeft  ? '' : 'hidden'}`} />
        <button
          className={`map-scroll-btn left  ${canScrollLeft  ? '' : 'hidden'}`}
          onClick={() => scrollBy('left')}
          aria-label="Scroll kiri"
        >‹</button>

        {/* Scrollable canvas */}
        <div
          className="map-canvas-scroll"
          ref={scrollRef}
          onScroll={updateScrollState}
        >
          <Stage width={stageWidth} height={CANVAS_H}>
            <Layer>
              <Rect x={0} y={0} width={stageWidth} height={CANVAS_H} fill={C.bg} />

              {aisleXPositions.map((ax, i) => (
                <Group key={i}>
                  <Rect x={ax} y={ROW_LABEL_H} width={AISLE_W}
                    height={CANVAS_H - ENTRANCE_H - ROW_LABEL_H} fill={C.aisle} />
                  <Line
                    points={[ax+AISLE_W/2, ROW_LABEL_H+4, ax+AISLE_W/2, CANVAS_H-ENTRANCE_H-4]}
                    stroke={C.aisleStripe} strokeWidth={1} dash={[7,6]}
                  />
                  <Text text="↕" x={ax} y={CANVAS_H-ENTRANCE_H-20}
                    width={AISLE_W} align="center" fontSize={10} fill={C.muted} />
                </Group>
              ))}

              {['A','B','C'].map(row => rowXPositions[row] !== undefined && (
                <Text key={row} text={`ROW ${row}`}
                  x={rowXPositions[row]} y={5} width={SLOT_W} align="center"
                  fontSize={9} fontStyle="bold" fill={C.muted} letterSpacing={2} />
              ))}

              {state.slots.map(slot => (
                <SlotShape
                  key={slot.id} slot={slot} C={C}
                  isSelected={state.selectedSlotId === slot.id}
                  isDimmed={hasFilter && !filteredIds.has(slot.id)}
                  isScrollingRef={isScrollingRef}
                  onTap={() => {
                    if (slot.status === 'available')
                      selectSlot(slot.id === state.selectedSlotId ? null : slot.id);
                  }}
                />
              ))}

              <Rect x={0} y={CANVAS_H-ENTRANCE_H} width={stageWidth} height={ENTRANCE_H} fill={C.aisle} />
              <Line points={[0, CANVAS_H-ENTRANCE_H, stageWidth, CANVAS_H-ENTRANCE_H]}
                stroke={C.entrance} strokeWidth={1.5} />
              <Text text="⬇   ENTRANCE / EXIT   ⬇"
                x={0} y={CANVAS_H-ENTRANCE_H+10} width={stageWidth} align="center"
                fontSize={11} fontStyle="bold" fill={C.entrance} letterSpacing={2} />
            </Layer>
          </Stage>
        </div>

        <div className={`map-fade-right ${canScrollRight ? '' : 'hidden'}`} />
        <button
          className={`map-scroll-btn right ${canScrollRight ? '' : 'hidden'}`}
          onClick={() => scrollBy('right')}
          aria-label="Scroll kanan"
        >›</button>
      </div>
    </div>
  );
}
