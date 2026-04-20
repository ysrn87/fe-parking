import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { ParkingState, ParkingAction, Booking, ParkingSlot } from '../types';
import { generateParkingSlots, generateId } from '../utils/parking';

const STORAGE_KEY = 'parking_app_state';

const initialState: ParkingState = {
  slots: generateParkingSlots(),
  bookings: [],
  selectedSlotId: null,
  activeBookingId: null,
  view: 'map',
  searchQuery: '',
  filterSize: 'all',
  filterStatus: 'all',
};

function reducer(state: ParkingState, action: ParkingAction): ParkingState {
  switch (action.type) {
    case 'LOAD_STATE': {
      return { ...state, slots: action.payload.slots, bookings: action.payload.bookings };
    }
    case 'SELECT_SLOT':
      return { ...state, selectedSlotId: action.payload };
    case 'BOOK_SLOT': {
      const booking = action.payload;
      const slots = state.slots.map((s) =>
        s.id === booking.slotId ? { ...s, status: 'occupied' as const, bookingId: booking.id } : s
      );
      return {
        ...state,
        slots,
        bookings: [...state.bookings, booking],
        selectedSlotId: null,
        activeBookingId: booking.id,
        view: 'map',
      };
    }
    case 'END_SESSION': {
      const booking = state.bookings.find((b) => b.id === action.payload);
      if (!booking) return state;
      const slots = state.slots.map((s) =>
        s.id === booking.slotId ? { ...s, status: 'available' as const, bookingId: undefined } : s
      );
      const bookings = state.bookings.map((b) =>
        b.id === action.payload ? { ...b, status: 'ended' as const } : b
      );
      return { ...state, slots, bookings, activeBookingId: null, view: 'map' };
    }
    case 'SET_VIEW':
      return { ...state, view: action.payload };
    case 'SET_ACTIVE_BOOKING':
      return { ...state, activeBookingId: action.payload, view: action.payload ? 'detail' : 'map' };
    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload };
    case 'SET_FILTER_SIZE':
      return { ...state, filterSize: action.payload };
    case 'SET_FILTER_STATUS':
      return { ...state, filterStatus: action.payload };
    default:
      return state;
  }
}

interface ParkingContextType {
  state: ParkingState;
  dispatch: React.Dispatch<ParkingAction>;
  bookSlot: (slotId: string, data: { name: string; vehicleNumber: string; vehicleType: Booking['vehicleType']; duration: number }) => void;
  endSession: (bookingId: string) => void;
  selectSlot: (slotId: string | null) => void;
  viewBooking: (bookingId: string) => void;
  filteredSlots: ParkingSlot[];
  getBookingForSlot: (slotId: string) => Booking | undefined;
  getActiveBooking: () => Booking | undefined;
}

const ParkingContext = createContext<ParkingContextType | null>(null);

export function ParkingProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.slots && parsed.bookings) {
          dispatch({ type: 'LOAD_STATE', payload: parsed });
        }
      }
    } catch {}
  }, []);

  // Persist to localStorage on state change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ slots: state.slots, bookings: state.bookings }));
  }, [state.slots, state.bookings]);

  const bookSlot = (slotId: string, data: { name: string; vehicleNumber: string; vehicleType: Booking['vehicleType']; duration: number }) => {
    const booking: Booking = {
      id: generateId(),
      slotId,
      name: data.name,
      vehicleNumber: data.vehicleNumber,
      vehicleType: data.vehicleType,
      duration: data.duration,
      startTime: new Date().toISOString(),
      status: 'active',
    };
    dispatch({ type: 'BOOK_SLOT', payload: booking });
  };

  const endSession = (bookingId: string) => {
    dispatch({ type: 'END_SESSION', payload: bookingId });
  };

  const selectSlot = (slotId: string | null) => {
    dispatch({ type: 'SELECT_SLOT', payload: slotId });
  };

  const viewBooking = (bookingId: string) => {
    dispatch({ type: 'SET_ACTIVE_BOOKING', payload: bookingId });
  };

  const filteredSlots = state.slots.filter((slot) => {
    const q = state.searchQuery.toLowerCase();
    const matchSearch = !q || slot.id.toLowerCase().includes(q) || slot.row.toLowerCase().includes(q) || slot.size.toLowerCase().includes(q);
    const matchSize = state.filterSize === 'all' || slot.size === state.filterSize;
    const matchStatus = state.filterStatus === 'all' || slot.status === state.filterStatus;
    return matchSearch && matchSize && matchStatus;
  });

  const getBookingForSlot = (slotId: string) =>
    state.bookings.find((b) => b.slotId === slotId && b.status === 'active');

  const getActiveBooking = () =>
    state.bookings.find((b) => b.id === state.activeBookingId);

  return (
    <ParkingContext.Provider value={{ state, dispatch, bookSlot, endSession, selectSlot, viewBooking, filteredSlots, getBookingForSlot, getActiveBooking }}>
      {children}
    </ParkingContext.Provider>
  );
}

export function useParkingContext() {
  const ctx = useContext(ParkingContext);
  if (!ctx) throw new Error('useParkingContext must be used within ParkingProvider');
  return ctx;
}
