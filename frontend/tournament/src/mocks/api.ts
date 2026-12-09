// Appels bouchonnés : chaque fonction reproduit un endpoint du backend (même route, mêmes DTO,
// mêmes règles métier, même format d'erreur). Aucun appel réseau : tout est en mémoire.
import { users, type MockUser } from './data'

// ---------- types communs ----------

export type Role = 'ADMIN' | 'USER'

export interface UserDto {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

export interface UserSummary {
  id: string
  displayName: string
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: UserDto
}

/** Format d'erreur unique de l'API (§4.5). */
export interface ApiError {
  timestamp: string
  status: number
  code: string
  message: string
  path: string
  fields?: Record<string, string>
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface DemoAccount {
  email: string
  password: string
  displayName: string
  role: Role
  note?: string
}

// ---------- outillage du bouchon ----------

class Failure {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly message: string,
    readonly fields?: Record<string, string>,
  ) {}
}

function fail(status: number, code: string, message: string, fields?: Record<string, string>): never {
  throw new Failure(status, code, message, fields)
}

const notFound = (what: string): never => fail(404, 'NOT_FOUND', `${what} introuvable`)
const forbidden = (message: string): never => fail(403, 'FORBIDDEN', message)
const conflict = (code: string, message: string): never => fail(409, code, message)
const invalid = (field: string, message: string): never =>
  fail(400, 'VALIDATION_ERROR', 'Données invalides', { [field]: message })

/** Délai simulé (200 à 500 ms), copie profonde du résultat, conversion des erreurs au format de l'API. */
async function call<T>(path: string, fn: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 200 + Math.floor(Math.random() * 300)))
  try {
    const result = fn()
    return result === undefined ? result : (JSON.parse(JSON.stringify(result)) as T)
  } catch (e) {
    if (e instanceof Failure) {
      const error: ApiError = {
        timestamp: new Date().toISOString(),
        status: e.status,
        code: e.code,
        message: e.message,
        path,
        ...(e.fields ? { fields: e.fields } : {}),
      }
      throw error
    }
    throw e
  }
}

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

function paginate<T>(all: T[], page = 0, size = 20): Page<T> {
  const safeSize = Math.max(1, Math.min(size, 100))
  const safePage = Math.max(0, page)
  return {
    content: all.slice(safePage * safeSize, safePage * safeSize + safeSize),
    page: safePage,
    size: safeSize,
    totalElements: all.length,
    totalPages: Math.ceil(all.length / safeSize),
  }
}

const nowIso = () => new Date().toISOString()
const todayIso = () => toIsoDate(new Date())

function toIsoDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00`)
  d.setDate(d.getDate() + days)
  return toIsoDate(d)
}

// ---------- session et utilisateurs ----------

let session: MockUser | null = null

function currentUser(): MockUser {
  if (!session) fail(401, 'UNAUTHORIZED', 'Authentification requise')
  return session as MockUser
}

function requireAdmin(): MockUser {
  const me = currentUser()
  if (me.role !== 'ADMIN') forbidden('Action réservée aux administrateurs')
  return me
}

const isAdmin = (u: MockUser) => u.role === 'ADMIN'

function nameOf(id: string): string {
  return users.find((u) => u.id === id)?.displayName ?? 'Utilisateur supprimé'
}

function summary(id: string): UserSummary {
  return { id, displayName: nameOf(id) }
}

function toUserDto(u: MockUser): UserDto {
  return { id: u.id, email: u.email, displayName: u.displayName, role: u.role, enabled: u.enabled }
}

/** POST /api/auth/login */
function login(email: string, password: string): Promise<TokenResponse> {
  return call('/api/auth/login', () => {
    const user = users.find((u) => u.email === email.trim().toLowerCase() && u.password === password)
    if (!user) fail(401, 'BAD_CREDENTIALS', 'Email ou mot de passe incorrect')
    const u = user as MockUser
    if (!u.enabled) fail(403, 'ACCOUNT_DISABLED', 'Ce compte est désactivé')
    session = u
    return { accessToken: `mock-access-${u.id}`, refreshToken: `mock-refresh-${u.id}`, expiresIn: 900, user: toUserDto(u) }
  })
}

/** GET /api/auth/me */
function me(): Promise<UserDto> {
  return call('/api/auth/me', () => toUserDto(currentUser()))
}

function logout(): void {
  session = null
}

/** Uniquement pour la page Connexion : rappel des identifiants de démonstration. */
function demoAccounts(): DemoAccount[] {
  return users
    .filter((u) => u.enabled)
    .map((u) => ({ email: u.email, password: u.password, displayName: u.displayName, role: u.role, note: u.note }))
}

const authApi = { login, me, logout, demoAccounts }

// Les déclarations ci-dessous peuvent ne pas toutes servir dans chaque application.
void notFound; void forbidden; void conflict; void invalid; void paginate; void nowIso; void todayIso
void addDays; void requireAdmin; void isAdmin; void nameOf; void summary; void uuid

// ======================================================================
// API de l'application
// ======================================================================
import { entries, matches, ratings, tournaments, type EntryRecord, type Format, type MatchRecord, type MatchStatus, type Mode, type RatingRecord, type TournamentRecord, type TournamentStatus } from './data'

export type { Format, MatchStatus, Mode, TournamentStatus } from './data'

export interface TournamentRequest { name: string; format: Format; mode: Mode; registrationDeadline: string }
export interface TournamentSummary { id: string; name: string; format: Format; mode: Mode; status: TournamentStatus; registrationDeadline: string; organizerName: string; entries: number; registered: boolean }
export interface EntryDto { id: string; name: string; playerIds: string[]; elo: number; seed: number | null }
export interface MatchDto {
  id: string; round: number; position: number; entryA: EntryDto | null; entryB: EntryDto | null; scoreA: number | null; scoreB: number | null
  status: MatchStatus; reportedBy: string | null; reportedByName: string | null; winnerId: string | null; canReport: boolean; canConfirm: boolean; tournamentName: string
}
export interface StandingDto { entryId: string; name: string; played: number; wins: number; losses: number; pointsFor: number; pointsAgainst: number }
export interface TournamentDto {
  id: string; name: string; format: Format; mode: Mode; status: TournamentStatus; registrationDeadline: string; organizerId: string; organizerName: string
  organizer: boolean; registered: boolean; rounds: number; entries: EntryDto[]; matches: MatchDto[]; standings: StandingDto[]; champion: EntryDto | null
}
export interface RankingRow { rank: number; userId: string; name: string; elo: number; played: number; wins: number }
export interface PlayerDto { userId: string; name: string; elo: number; played: number; wins: number; history: MatchDto[] }

const K = 32
const START_ELO = 1000
const MIN_ENTRIES = 4
const WIN = 10

// ---------- règles (identiques à TournamentService) ----------

const has = (e: EntryRecord, u: string) => e.player1Id === u || e.player2Id === u
const entry = (id: string) => entries.find((e) => e.id === id) as EntryRecord
const eloOfUser = (u: string) => ratings.find((r) => r.userId === u)?.elo ?? START_ELO
const eloOf = (e: EntryRecord) => (e.player2Id ? Math.round((eloOfUser(e.player1Id) + eloOfUser(e.player2Id)) / 2) : eloOfUser(e.player1Id))
const findTournament = (id: string) => tournaments.find((t) => t.id === id) ?? notFound('Tournoi')
const findMatch = (id: string) => matches.find((m) => m.id === id) ?? notFound('Match')
const shuffle = <T,>(list: T[]) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
}

const entryDto = (e: EntryRecord): EntryDto => ({
  id: e.id, name: e.player2Id ? `${nameOf(e.player1Id)} / ${nameOf(e.player2Id)}` : nameOf(e.player1Id),
  playerIds: e.player2Id ? [e.player1Id, e.player2Id] : [e.player1Id], elo: eloOf(e), seed: e.seed,
})

function matchDto(m: MatchRecord, me: string | null): MatchDto {
  const a = m.entryAId ? entry(m.entryAId) : null
  const b = m.entryBId ? entry(m.entryBId) : null
  const inA = !!me && !!a && has(a, me)
  const inB = !!me && !!b && has(b, me)
  const reporterInA = !!m.reportedBy && !!a && has(a, m.reportedBy)
  return {
    id: m.id, round: m.round, position: m.position, entryA: a && entryDto(a), entryB: b && entryDto(b), scoreA: m.scoreA, scoreB: m.scoreB,
    status: m.status, reportedBy: m.reportedBy, reportedByName: m.reportedBy ? nameOf(m.reportedBy) : null, winnerId: m.winnerId,
    canReport: m.status === 'SCHEDULED' && (inA || inB), canConfirm: m.status === 'REPORTED' && ((inA && !reporterInA) || (inB && reporterInA)),
    tournamentName: findTournament(m.tournamentId).name,
  }
}

/** Ordre de tableau standard : 1 contre N, 2 contre N-1… */
function seedOrder(size: number): number[] {
  let order = [1, 2]
  while (order.length < size) {
    const m = order.length * 2 + 1
    order = order.flatMap((s) => [s, m - s])
  }
  return order
}

function advance(m: MatchRecord) {
  const next = matches.find((x) => x.tournamentId === m.tournamentId && x.round === m.round + 1 && x.position === Math.floor(m.position / 2))
  if (!next) {
    findTournament(m.tournamentId).status = 'FINISHED'
    return
  }
  if (m.position % 2 === 0) next.entryAId = m.winnerId
  else next.entryBId = m.winnerId
  if (next.entryAId && next.entryBId) next.status = 'SCHEDULED'
}

function generate(t: TournamentRecord) {
  const es = entries.filter((e) => e.tournamentId === t.id).sort((a, b) => a.at - b.at)
  shuffle(es)
  es.sort((a, b) => eloOf(b) - eloOf(a))
  es.forEach((e, i) => (e.seed = i + 1))
  t.status = 'IN_PROGRESS'
  const blank = (round: number, position: number, a: string | null = null, b: string | null = null): MatchRecord => ({ id: uuid(), tournamentId: t.id, round, position, entryAId: a, entryBId: b, scoreA: null, scoreB: null, reportedBy: null, status: a && b ? 'SCHEDULED' : 'WAITING', winnerId: null, confirmedAt: null })
  if (t.format === 'ROUND_ROBIN') {
    const pairs: [EntryRecord, EntryRecord][] = []
    es.forEach((a, i) => es.slice(i + 1).forEach((b) => pairs.push([a, b])))
    shuffle(pairs)
    pairs.forEach(([a, b], p) => matches.push(blank(1, p, a.id, b.id)))
    return
  }
  let size = 2
  while (size < es.length) size *= 2
  const order = seedOrder(size)
  for (let r = 1; size >> r >= 1; r++) for (let p = 0; p < size >> r; p++) matches.push(blank(r, p))
  for (let p = 0; p < size / 2; p++) {
    const m = matches.find((x) => x.tournamentId === t.id && x.round === 1 && x.position === p) as MatchRecord
    const sa = order[2 * p]
    const sb = order[2 * p + 1]
    m.entryAId = sa <= es.length ? es[sa - 1].id : null
    m.entryBId = sb <= es.length ? es[sb - 1].id : null
    if (!m.entryAId || !m.entryBId) {
      m.status = 'BYE'
      m.winnerId = m.entryAId ?? m.entryBId
      advance(m)
    } else m.status = 'SCHEDULED'
  }
}

function rating(u: string): RatingRecord {
  let r = ratings.find((x) => x.userId === u)
  if (!r) {
    r = { userId: u, elo: START_ELO, played: 0, wins: 0 }
    ratings.push(r)
  }
  return r
}

function updateElo(m: MatchRecord) {
  const a = entry(m.entryAId as string)
  const b = entry(m.entryBId as string)
  const ra = [a.player1Id, a.player2Id].filter((x): x is string => !!x).map(rating)
  const rb = [b.player1Id, b.player2Id].filter((x): x is string => !!x).map(rating)
  const avg = (rs: RatingRecord[]) => rs.reduce((s, r) => s + r.elo, 0) / rs.length
  const aWins = m.winnerId === a.id
  const expectedA = 1 / (1 + 10 ** ((avg(rb) - avg(ra)) / 400))
  const delta = Math.round(K * ((aWins ? 1 : 0) - expectedA))
  const apply = (r: RatingRecord, d: number, win: boolean) => Object.assign(r, { elo: r.elo + d, played: r.played + 1, wins: r.wins + (win ? 1 : 0) })
  ra.forEach((r) => apply(r, delta, aWins))
  rb.forEach((r) => apply(r, -delta, !aWins))
}

function sideOf(m: MatchRecord, me: string): 'A' | 'B' {
  if (m.entryAId && has(entry(m.entryAId), me)) return 'A'
  if (m.entryBId && has(entry(m.entryBId), me)) return 'B'
  return forbidden('Vous ne jouez pas ce match')
}

function reportedByOpponent(id: string) {
  const me = currentUser()
  const m = findMatch(id)
  const mine = sideOf(m, me.id)
  if (m.status !== 'REPORTED') conflict('INVALID_STATUS_TRANSITION', 'Aucun score en attente de confirmation')
  const reporter = has(entry(m.entryAId as string), m.reportedBy as string) ? 'A' : 'B'
  if (mine === reporter) conflict('SCORE_NOT_CONFIRMABLE', 'Le score doit être confirmé par un joueur du camp adverse')
  return m
}

function standings(t: TournamentRecord): StandingDto[] {
  const rows = new Map(entries.filter((e) => e.tournamentId === t.id).map((e) => [e.id, { entryId: e.id, name: entryDto(e).name, played: 0, wins: 0, losses: 0, pointsFor: 0, pointsAgainst: 0 }]))
  matches.filter((m) => m.tournamentId === t.id && m.status === 'CONFIRMED').forEach((m) => {
    const a = rows.get(m.entryAId as string)!
    const b = rows.get(m.entryBId as string)!
    a.played++
    b.played++
    a.pointsFor += m.scoreA as number
    a.pointsAgainst += m.scoreB as number
    b.pointsFor += m.scoreB as number
    b.pointsAgainst += m.scoreA as number
    if (m.winnerId === a.entryId) { a.wins++; b.losses++ } else { b.wins++; a.losses++ }
  })
  return [...rows.values()].sort((x, y) => y.wins - x.wins || (y.pointsFor - y.pointsAgainst) - (x.pointsFor - x.pointsAgainst))
}

function detail(t: TournamentRecord): TournamentDto {
  const me = currentUser()
  const es = entries.filter((e) => e.tournamentId === t.id)
  const ms = matches.filter((m) => m.tournamentId === t.id).sort((a, b) => a.round - b.round || a.position - b.position)
  const st = t.format === 'ROUND_ROBIN' && ms.length ? standings(t) : []
  let champion: EntryDto | null = null
  if (t.status === 'FINISHED') {
    if (t.format === 'SINGLE_ELIMINATION') {
      const final = ms[ms.length - 1]
      champion = final?.winnerId ? entryDto(entry(final.winnerId)) : null
    } else champion = st[0] ? entryDto(entry(st[0].entryId)) : null
  }
  return {
    id: t.id, name: t.name, format: t.format, mode: t.mode, status: t.status, registrationDeadline: t.registrationDeadline,
    organizerId: t.organizerId, organizerName: nameOf(t.organizerId), organizer: t.organizerId === me.id, registered: es.some((e) => has(e, me.id)),
    rounds: Math.max(0, ...ms.map((m) => m.round)),
    entries: es.map(entryDto).sort((a, b) => (a.seed ?? 999) - (b.seed ?? 999) || b.elo - a.elo),
    matches: ms.map((m) => matchDto(m, me.id)), standings: st, champion,
  }
}

// ---------- jeu de démonstration : la Coupe d'automne est lancée ----------

;(() => {
  const t = tournaments[0]
  generate(t)
  const first = matches.filter((m) => m.tournamentId === t.id && m.status === 'SCHEDULED')
  // un match joué et confirmé, un score saisi par Bob en attente de confirmation
  const played = first[0]
  if (played) {
    Object.assign(played, { scoreA: 10, scoreB: 7, reportedBy: entry(played.entryAId as string).player1Id, status: 'CONFIRMED', winnerId: played.entryAId, confirmedAt: nowIso() })
    advance(played)
  }
  const pending = matches.find((m) => m.tournamentId === t.id && m.status === 'SCHEDULED' && [m.entryAId, m.entryBId].some((e) => e && has(entry(e), 'u-bob')))
  if (pending) {
    const bobInA = has(entry(pending.entryAId as string), 'u-bob')
    Object.assign(pending, { scoreA: bobInA ? 10 : 8, scoreB: bobInA ? 8 : 10, reportedBy: 'u-bob', status: 'REPORTED' })
  }
})()

// ---------- endpoints ----------

/** GET /api/tournaments?status= */
function listTournaments(status?: TournamentStatus): Promise<TournamentSummary[]> {
  return call('/api/tournaments', () => {
    const me = currentUser()
    return tournaments.filter((t) => !status || t.status === status).sort((a, b) => b.registrationDeadline.localeCompare(a.registrationDeadline)).map((t) => ({
      id: t.id, name: t.name, format: t.format, mode: t.mode, status: t.status, registrationDeadline: t.registrationDeadline, organizerName: nameOf(t.organizerId),
      entries: entries.filter((e) => e.tournamentId === t.id).length, registered: entries.some((e) => e.tournamentId === t.id && has(e, me.id)),
    }))
  })
}

/** POST /api/tournaments */
function createTournament(req: TournamentRequest): Promise<TournamentDto> {
  return call('/api/tournaments', () => {
    const me = currentUser()
    if (!req.name.trim()) invalid('name', 'ne doit pas être vide')
    if (!(new Date(req.registrationDeadline).getTime() > Date.now())) invalid('registrationDeadline', 'doit être dans le futur')
    const t: TournamentRecord = { id: uuid(), name: req.name.trim(), format: req.format, mode: req.mode, registrationDeadline: new Date(req.registrationDeadline).toISOString(), organizerId: me.id, status: 'REGISTRATION', createdAt: nowIso() }
    tournaments.push(t)
    return detail(t)
  })
}

/** GET /api/tournaments/{id} */
function getTournament(id: string): Promise<TournamentDto> {
  return call(`/api/tournaments/${id}`, () => detail(findTournament(id)))
}

/** POST /api/tournaments/{id}/registrations */
function register(id: string, partnerId?: string): Promise<TournamentDto> {
  return call(`/api/tournaments/${id}/registrations`, () => {
    const me = currentUser()
    const t = findTournament(id)
    if (t.status !== 'REGISTRATION' || nowIso() >= t.registrationDeadline) conflict('REGISTRATION_CLOSED', 'Les inscriptions sont closes')
    if (t.mode === 'DOUBLES' && !partnerId) invalid('partnerId', 'obligatoire en double')
    if (t.mode === 'SINGLES' && partnerId) invalid('partnerId', 'interdit en simple')
    if (partnerId === me.id) invalid('partnerId', 'vous ne pouvez pas être votre propre coéquipier')
    const es = entries.filter((e) => e.tournamentId === id)
    if (es.some((e) => has(e, me.id))) conflict('ALREADY_REGISTERED', 'Vous êtes déjà inscrit à ce tournoi')
    if (partnerId && es.some((e) => has(e, partnerId))) conflict('PARTNER_ALREADY_REGISTERED', 'Votre coéquipier est déjà inscrit')
    entries.push({ id: uuid(), tournamentId: id, player1Id: me.id, player2Id: partnerId ?? null, seed: null, at: Date.now() })
    return detail(t)
  })
}

/** DELETE /api/tournaments/{id}/registrations/me */
function unregister(id: string): Promise<TournamentDto> {
  return call(`/api/tournaments/${id}/registrations/me`, () => {
    const me = currentUser()
    const t = findTournament(id)
    if (t.status !== 'REGISTRATION') conflict('REGISTRATION_CLOSED', 'Le tableau est déjà généré')
    const i = entries.findIndex((e) => e.tournamentId === id && has(e, me.id))
    if (i < 0) notFound('Inscription')
    entries.splice(i, 1)
    return detail(t)
  })
}

/** POST /api/tournaments/{id}/start — organisateur */
function start(id: string): Promise<TournamentDto> {
  return call(`/api/tournaments/${id}/start`, () => {
    const t = findTournament(id)
    if (t.organizerId !== currentUser().id) forbidden("Action réservée à l'organisateur")
    if (t.status !== 'REGISTRATION') conflict('INVALID_STATUS_TRANSITION', 'Le tableau est déjà généré')
    const n = entries.filter((e) => e.tournamentId === id).length
    if (n < MIN_ENTRIES) conflict('NOT_ENOUGH_PLAYERS', `${MIN_ENTRIES} participants minimum (${n} inscrits)`)
    generate(t)
    return detail(t)
  })
}

/** PUT /api/tournaments/matches/{matchId}/score — 10 points gagnants */
function reportScore(matchId: string, scoreA: number, scoreB: number): Promise<MatchDto> {
  return call(`/api/tournaments/matches/${matchId}/score`, () => {
    const me = currentUser()
    const m = findMatch(matchId)
    sideOf(m, me.id)
    if (m.status !== 'SCHEDULED') conflict('INVALID_STATUS_TRANSITION', m.status === 'REPORTED' ? "Un score est déjà saisi : l'adversaire doit le confirmer ou le contester" : 'Ce match ne peut pas recevoir de score')
    if (![scoreA, scoreB].every((s) => Number.isInteger(s) && s >= 0 && s <= WIN)) invalid('scoreA', 'doit être compris entre 0 et 10')
    if ((scoreA === WIN) === (scoreB === WIN)) invalid('scoreA', `exactement un camp doit atteindre ${WIN} points`)
    Object.assign(m, { scoreA, scoreB, reportedBy: me.id, status: 'REPORTED' })
    return matchDto(m, me.id)
  })
}

/** POST /api/tournaments/matches/{matchId}/confirm — camp adverse */
function confirm(matchId: string): Promise<MatchDto> {
  return call(`/api/tournaments/matches/${matchId}/confirm`, () => {
    const m = reportedByOpponent(matchId)
    Object.assign(m, { winnerId: (m.scoreA as number) > (m.scoreB as number) ? m.entryAId : m.entryBId, status: 'CONFIRMED', confirmedAt: nowIso() })
    updateElo(m)
    const t = findTournament(m.tournamentId)
    if (t.format === 'SINGLE_ELIMINATION') advance(m)
    else if (matches.filter((x) => x.tournamentId === t.id).every((x) => x.status === 'CONFIRMED')) t.status = 'FINISHED'
    return matchDto(m, currentUser().id)
  })
}

/** POST /api/tournaments/matches/{matchId}/dispute — camp adverse */
function dispute(matchId: string): Promise<MatchDto> {
  return call(`/api/tournaments/matches/${matchId}/dispute`, () => {
    const m = reportedByOpponent(matchId)
    Object.assign(m, { scoreA: null, scoreB: null, reportedBy: null, status: 'SCHEDULED' })
    return matchDto(m, currentUser().id)
  })
}

/** GET /api/tournaments/me/matches */
function myMatches(): Promise<MatchDto[]> {
  return call('/api/tournaments/me/matches', () => {
    const me = currentUser()
    const mine = new Set(entries.filter((e) => has(e, me.id)).map((e) => e.id))
    return matches
      .filter((m) => (mine.has(m.entryAId ?? '') || mine.has(m.entryBId ?? '')) && m.status !== 'BYE' && m.status !== 'WAITING')
      .map((m) => matchDto(m, me.id))
      .sort((a, b) => Number(!(a.canReport || a.canConfirm)) - Number(!(b.canReport || b.canConfirm)) || Number(a.status === 'CONFIRMED') - Number(b.status === 'CONFIRMED'))
  })
}

/** GET /api/tournaments/ranking */
function ranking(): Promise<RankingRow[]> {
  return call('/api/tournaments/ranking', () => ratings.filter((r) => r.played > 0).sort((a, b) => b.elo - a.elo || b.wins - a.wins)
    .map((r, i) => ({ rank: i + 1, userId: r.userId, name: nameOf(r.userId), elo: r.elo, played: r.played, wins: r.wins })))
}

/** GET /api/tournaments/players/{userId} */
function player(userId: string): Promise<PlayerDto> {
  return call(`/api/tournaments/players/${userId}`, () => {
    const me = currentUser()
    if (!users.some((u) => u.id === userId)) notFound('Utilisateur')
    const r = ratings.find((x) => x.userId === userId) ?? { elo: START_ELO, played: 0, wins: 0 }
    const mine = new Set(entries.filter((e) => has(e, userId)).map((e) => e.id))
    const history = matches.filter((m) => m.status === 'CONFIRMED' && (mine.has(m.entryAId ?? '') || mine.has(m.entryBId ?? '')))
      .sort((a, b) => (b.confirmedAt ?? '').localeCompare(a.confirmedAt ?? '')).map((m) => matchDto(m, me.id))
    return { userId, name: nameOf(userId), elo: r.elo, played: r.played, wins: r.wins, history }
  })
}

/** GET /api/tournaments/players */
function players(): Promise<UserSummary[]> {
  return call('/api/tournaments/players', () => users.filter((u) => u.enabled).map((u) => summary(u.id)))
}

export const mockApi = { ...authApi, listTournaments, createTournament, getTournament, register, unregister, start, reportScore, confirm, dispute, myMatches, ranking, player, players }
