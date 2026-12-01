import { GameSession, PatientInfo } from './Types';

// Dummy linked patient. Replace with Firestore once patient↔caregiver linking exists.
export const PATIENT: PatientInfo = {
  name: 'John Doe',
  age: 72,
  bloodGroup: 'B+',
  emergencyContact: 'Anita (Daughter) · 98765 43210',
  notes: 'Enjoys morning walks. Needs reminders for medicine and water.',
};

export const GAME_HISTORY: GameSession[] = [
  { date: '2026-11-24', difficulty: 'easy', moves: 7, seconds: 62 },
  { date: '2026-11-25', difficulty: 'easy', moves: 5, seconds: 48 },
  { date: '2026-11-26', difficulty: 'medium', moves: 14, seconds: 150 },
  { date: '2026-11-27', difficulty: 'easy', moves: 4, seconds: 35 },
  { date: '2026-11-28', difficulty: 'medium', moves: 12, seconds: 121 },
  { date: '2026-11-29', difficulty: 'medium', moves: 10, seconds: 98 },
  { date: '2026-11-30', difficulty: 'hard', moves: 19, seconds: 210 },
];