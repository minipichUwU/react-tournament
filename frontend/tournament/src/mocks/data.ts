// Données de démonstration, chargées en mémoire au démarrage de l'application.
import type { Role } from './api'

export interface MockUser {
  id: string
  email: string
  password: string
  displayName: string
  role: Role
  enabled: boolean
  note?: string
}

export const users: MockUser[] = [
  { id: 'u-admin', email: 'admin@example.com', password: 'change-me', displayName: 'Admin Démo', role: 'ADMIN', enabled: true },
  { id: 'u-alice', email: 'alice@example.com', password: 'alice123', displayName: 'Alice Martin', role: 'USER', enabled: true, note: 'organise la Coupe d\'automne, a un score à confirmer' },
  { id: 'u-bob', email: 'bob@example.com', password: 'bob123', displayName: 'Bob Durand', role: 'USER', enabled: true, note: 'a saisi un score en attente' },
  { id: 'u-chloe', email: 'chloe@example.com', password: 'chloe123', displayName: 'Chloé Bernard', role: 'USER', enabled: true },
  { id: 'u-david', email: 'david@example.com', password: 'david123', displayName: 'David Petit', role: 'USER', enabled: true },
  { id: 'u-emma', email: 'emma@example.com', password: 'emma123', displayName: 'Emma Robert', role: 'USER', enabled: true },
  { id: 'u-farid', email: 'farid@example.com', password: 'farid123', displayName: 'Farid Haddad', role: 'USER', enabled: true },
]

// ---------- Tournoi de baby-foot ----------

export type Format = 'SINGLE_ELIMINATION' | 'ROUND_ROBIN'
export type Mode = 'SINGLES' | 'DOUBLES'
export type TournamentStatus = 'REGISTRATION' | 'IN_PROGRESS' | 'FINISHED'
export type MatchStatus = 'WAITING' | 'SCHEDULED' | 'REPORTED' | 'CONFIRMED' | 'BYE'

export interface TournamentRecord { id: string; name: string; format: Format; mode: Mode; registrationDeadline: string; organizerId: string; status: TournamentStatus; createdAt: string }
export interface EntryRecord { id: string; tournamentId: string; player1Id: string; player2Id: string | null; seed: number | null; at: number }
export interface MatchRecord {
  id: string; tournamentId: string; round: number; position: number
  entryAId: string | null; entryBId: string | null; scoreA: number | null; scoreB: number | null
  reportedBy: string | null; status: MatchStatus; winnerId: string | null; confirmedAt: string | null
}
export interface RatingRecord { userId: string; elo: number; played: number; wins: number }

const days = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString()

export const tournaments: TournamentRecord[] = [
  { id: 't-automne', name: "Coupe d'automne", format: 'SINGLE_ELIMINATION', mode: 'SINGLES', registrationDeadline: days(-2), organizerId: 'u-alice', status: 'REGISTRATION', createdAt: days(-10) },
  { id: 't-noel', name: 'Tournoi de Noël en double', format: 'SINGLE_ELIMINATION', mode: 'DOUBLES', registrationDeadline: days(10), organizerId: 'u-chloe', status: 'REGISTRATION', createdAt: days(-1) },
  { id: 't-poule', name: 'Poule du vendredi', format: 'ROUND_ROBIN', mode: 'SINGLES', registrationDeadline: days(3), organizerId: 'u-bob', status: 'REGISTRATION', createdAt: days(-1) },
]

export const entries: EntryRecord[] = [
  ...['u-alice', 'u-bob', 'u-chloe', 'u-david', 'u-emma', 'u-farid'].map((u, i) => ({ id: `e-a${i}`, tournamentId: 't-automne', player1Id: u, player2Id: null, seed: null, at: i })),
  { id: 'e-n1', tournamentId: 't-noel', player1Id: 'u-chloe', player2Id: 'u-david', seed: null, at: 10 },
  { id: 'e-n2', tournamentId: 't-noel', player1Id: 'u-emma', player2Id: 'u-farid', seed: null, at: 11 },
  { id: 'e-p1', tournamentId: 't-poule', player1Id: 'u-bob', player2Id: null, seed: null, at: 12 },
  { id: 'e-p2', tournamentId: 't-poule', player1Id: 'u-david', player2Id: null, seed: null, at: 13 },
  { id: 'e-p3', tournamentId: 't-poule', player1Id: 'u-emma', player2Id: null, seed: null, at: 14 },
]

export const matches: MatchRecord[] = []

export const ratings: RatingRecord[] = [
  { userId: 'u-emma', elo: 1088, played: 9, wins: 7 },
  { userId: 'u-bob', elo: 1042, played: 7, wins: 4 },
  { userId: 'u-alice', elo: 1016, played: 5, wins: 3 },
  { userId: 'u-david', elo: 973, played: 6, wins: 2 },
  { userId: 'u-chloe', elo: 961, played: 4, wins: 1 },
]
