import { users, type Format, type MatchStatus, type Mode, type TournamentStatus } from './data'

export type { Format, MatchStatus, Mode, TournamentStatus } from './data'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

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

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface CreateUserRequest {
  email: string
  password: string
  displayName: string
  role: Role
}

export interface UpdateUserRequest {
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

export interface ApiError {
  timestamp: string
  status: number
  code: string
  message: string
  path: string
  fields?: Record<string, string>
}

export interface DemoAccount {
  email: string
  password: string
  displayName: string
  role: Role
  note?: string
}

export interface EntryDto {
  id: string
  name: string
  playerIds: string[]
  elo: number
  seed: number | null
}

export interface MatchDto {
  id: string
  tournamentName: string
  round: number
  position: number
  entryA: EntryDto | null
  entryB: EntryDto | null
  scoreA: number | null
  scoreB: number | null
  winnerId: string | null
  status: MatchStatus
  reportedBy: string | null
  reportedByName: string | null
  canReport: boolean
  canConfirm: boolean
}

export interface StandingRow {
  entryId: string
  name: string
  played: number
  wins: number
  losses: number
  pointsFor: number
  pointsAgainst: number
}

export interface TournamentSummary {
  id: string
  name: string
  format: Format
  mode: Mode
  status: TournamentStatus
  registrationDeadline: string
  organizerName: string
  entries: number
  registered: boolean
}

export interface TournamentDto {
  id: string
  name: string
  format: Format
  mode: Mode
  status: TournamentStatus
  registrationDeadline: string
  organizerId: string
  organizerName: string
  organizer: boolean
  entries: EntryDto[]
  registered: boolean
  rounds: number
  matches: MatchDto[]
  standings: StandingRow[]
  champion: EntryDto | null
}

export interface TournamentRequest {
  name: string
  format: Format
  mode: Mode
  registrationDeadline: string
}

export interface RankingRow {
  rank: number
  userId: string
  name: string
  elo: number
  played: number
  wins: number
}

export interface PlayerDto {
  userId: string
  name: string
  elo: number
  played: number
  wins: number
  history: MatchDto[]
}

// ---------- client HTTP ----------

const REQUEST_TIMEOUT_MS = 65_000

let accessToken: string | null = null
let refreshToken: string | null = null
let refreshPromise: Promise<boolean> | null = null
let onUnauthorized: (() => void) | null = null

function setOnUnauthorized(cb: (() => void) | null): void {
  onUnauthorized = cb
}

async function fetchWithTimeout(url: string, init: RequestInit, path: string): Promise<Response> {
  const controller = new AbortController()
  let timedOut = false
  const timeoutId = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)

  const onExternalAbort = () => controller.abort()
  init.signal?.addEventListener('abort', onExternalAbort, { once: true })

  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } catch {
    const error: ApiError = timedOut
      ? {
          timestamp: new Date().toISOString(),
          status: 0,
          code: 'TIMEOUT',
          message: 'Le serveur met trop de temps à répondre. Veuillez réessayer.',
          path,
        }
      : {
          timestamp: new Date().toISOString(),
          status: 0,
          code: 'NETWORK_ERROR',
          message: 'Impossible de joindre le serveur. Vérifiez votre connexion.',
          path,
        }
    throw error
  } finally {
    clearTimeout(timeoutId)
    init.signal?.removeEventListener('abort', onExternalAbort)
  }
}

async function tryRefresh(): Promise<boolean> {
  if (!refreshToken) return false
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    try {
      const res = await fetchWithTimeout(
        `${BASE_URL}/api/auth/refresh`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        },
        '/api/auth/refresh',
      )
      if (!res.ok) return false
      const data = (await res.json()) as TokenResponse
      accessToken = data.accessToken
      refreshToken = data.refreshToken
      return true
    } catch {
      return false
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  const response = await fetchWithTimeout(`${BASE_URL}${path}`, { ...init, headers }, path)

  if (response.status === 401 && retry && !path.startsWith('/api/auth/')) {
    const refreshed = await tryRefresh()
    if (refreshed) {
      return request<T>(path, init, false)
    }
    accessToken = null
    refreshToken = null
    onUnauthorized?.()
  }

  if (!response.ok) {
    let error: ApiError
    try {
      error = (await response.json()) as ApiError
    } catch {
      error = {
        timestamp: new Date().toISOString(),
        status: response.status,
        code: 'HTTP_ERROR',
        message: response.statusText || `Erreur HTTP ${response.status}`,
        path,
      }
    }
    throw error
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

// ---------- auth ----------

async function login(email: string, password: string): Promise<TokenResponse> {
  const res = await request<TokenResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  accessToken = res.accessToken
  refreshToken = res.refreshToken
  return res
}

function me(): Promise<UserDto> {
  return request<UserDto>('/api/auth/me')
}

function logout(): void {
  const token = refreshToken
  accessToken = null
  refreshToken = null
  if (token) {
    void fetch(`${BASE_URL}/api/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token }),
    }).catch(() => undefined)
  }
}

function demoAccounts(): DemoAccount[] {
  return users
    .filter((u) => u.enabled)
    .map((u) => ({
      email: u.email,
      password: u.password,
      displayName: u.displayName,
      role: u.role,
      note: u.note,
    }))
}

// ---------- tournois ----------

function listTournaments(status?: TournamentStatus): Promise<TournamentSummary[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : ''
  return request<TournamentSummary[]>(`/api/tournaments${query}`)
}

function createTournament(body: TournamentRequest): Promise<TournamentDto> {
  return request<TournamentDto>('/api/tournaments', {
    method: 'POST',
    body: JSON.stringify({
      ...body,
      registrationDeadline: new Date(body.registrationDeadline).toISOString(),
    }),
  })
}

function getTournament(id: string): Promise<TournamentDto> {
  return request<TournamentDto>(`/api/tournaments/${encodeURIComponent(id)}`)
}

function register(id: string, partnerId?: string): Promise<TournamentDto> {
  return request<TournamentDto>(`/api/tournaments/${encodeURIComponent(id)}/registrations`, {
    method: 'POST',
    body: JSON.stringify(partnerId ? { partnerId } : {}),
  })
}

function unregister(id: string): Promise<TournamentDto> {
  return request<TournamentDto>(`/api/tournaments/${encodeURIComponent(id)}/registrations/me`, {
    method: 'DELETE',
  })
}

function start(id: string): Promise<TournamentDto> {
  return request<TournamentDto>(`/api/tournaments/${encodeURIComponent(id)}/start`, {
    method: 'POST',
  })
}

function reportScore(matchId: string, scoreA: number, scoreB: number): Promise<MatchDto> {
  return request<MatchDto>(`/api/tournaments/matches/${encodeURIComponent(matchId)}/score`, {
    method: 'PUT',
    body: JSON.stringify({ scoreA, scoreB }),
  })
}

function confirm(matchId: string): Promise<MatchDto> {
  return request<MatchDto>(`/api/tournaments/matches/${encodeURIComponent(matchId)}/confirm`, {
    method: 'POST',
  })
}

function dispute(matchId: string): Promise<MatchDto> {
  return request<MatchDto>(`/api/tournaments/matches/${encodeURIComponent(matchId)}/dispute`, {
    method: 'POST',
  })
}

function myMatches(): Promise<MatchDto[]> {
  return request<MatchDto[]>('/api/tournaments/me/matches')
}

function ranking(): Promise<RankingRow[]> {
  return request<RankingRow[]>('/api/tournaments/ranking')
}

function player(userId: string): Promise<PlayerDto> {
  return request<PlayerDto>(`/api/tournaments/players/${encodeURIComponent(userId)}`)
}

function players(): Promise<UserSummary[]> {
  return request<UserSummary[]>('/api/tournaments/players')
}

// ---------- utilisateurs (ADMIN) ----------

function listUsers(): Promise<Page<UserDto>> {
  return request<Page<UserDto>>('/api/users?size=100')
}

function createUser(body: CreateUserRequest): Promise<UserDto> {
  return request<UserDto>('/api/users', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

function updateUser(id: string, body: UpdateUserRequest): Promise<UserDto> {
  return request<UserDto>(`/api/users/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

function deleteUser(id: string): Promise<void> {
  return request<void>(`/api/users/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export const mockApi = {
  login,
  me,
  logout,
  setOnUnauthorized,
  demoAccounts,
  listTournaments,
  createTournament,
  getTournament,
  register,
  unregister,
  start,
  reportScore,
  confirm,
  dispute,
  myMatches,
  ranking,
  player,
  players,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
}
