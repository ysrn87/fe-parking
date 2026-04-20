import type { ParkingSlot, SlotSize } from '../types';

const SLOT_WIDTH = 70;
const SLOT_HEIGHT = 100;
const AISLE_WIDTH = 55;
const START_X = 20;
const START_Y = 30;

interface RowConfig {
  row: string;
  count: number;
  size: SlotSize;
}

const ROW_CONFIGS: RowConfig[] = [
  { row: 'A', count: 5, size: 'small' },
  { row: 'B', count: 5, size: 'medium' },
  { row: 'C', count: 4, size: 'large' },
];

export function generateParkingSlots(): ParkingSlot[] {
  const slots: ParkingSlot[] = [];
  let currentX = START_X;

  ROW_CONFIGS.forEach((config) => {
    for (let i = 0; i < config.count; i++) {
      slots.push({
        id: `${config.row}${i + 1}`,
        row: config.row,
        number: i + 1,
        size: config.size,
        status: 'available',
        x: currentX,
        y: START_Y + i * (SLOT_HEIGHT + 10),
      });
    }
    currentX += SLOT_WIDTH + AISLE_WIDTH;
  });

  return slots;
}

export const SLOT_DIMENSIONS = { width: SLOT_WIDTH, height: SLOT_HEIGHT };

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export function formatTime(seconds: number): string {
  const h = Math.floor(Math.abs(seconds) / 3600);
  const m = Math.floor((Math.abs(seconds) % 3600) / 60);
  const s = Math.abs(seconds) % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function getRemainingSeconds(startTime: string, durationMinutes: number): number {
  const end = new Date(startTime).getTime() + durationMinutes * 60 * 1000;
  return Math.floor((end - Date.now()) / 1000);
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export function getSizeLabel(size: SlotSize): string {
  return { small: 'Kecil (Motor)', medium: 'Sedang (Sedan)', large: 'Besar (SUV)' }[size];
}

export function getVehicleIcon(size: SlotSize): string {
  return { small: '🏍️', medium: '🚗', large: '🚙' }[size];
}
