import { expect, test } from '@playwright/test'

test('admin can log in and create a tournament', async ({ page }) => {
  const adminUser = {
    id: 'user-admin',
    email: 'admin@example.com',
    displayName: 'Admin',
    role: 'ADMIN',
    enabled: true,
  }
  const tournaments: Array<Record<string, unknown>> = []

  await page.route('**/api/**', async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const path = url.pathname
    const method = req.method()

    if (path === '/api/auth/login' && method === 'POST') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'e2e-token',
          refreshToken: 'e2e-refresh',
          user: adminUser,
        }),
      })
    }

    if (path === '/api/auth/me' && method === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(adminUser),
      })
    }

    if (path === '/api/tournaments' && method === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(tournaments),
      })
    }

    if (path === '/api/tournaments' && method === 'POST') {
      const body = req.postDataJSON() as {
        name: string
        format: string
        mode: string
        registrationDeadline: string
      }
      const created = {
        id: 'e2e-tournament-1',
        name: body.name,
        format: body.format ?? 'SINGLE_ELIMINATION',
        mode: body.mode ?? 'SINGLES',
        status: 'REGISTRATION',
        registrationDeadline: body.registrationDeadline ?? '2026-12-31T18:00:00Z',
        organizerId: adminUser.id,
        organizerName: adminUser.displayName,
        entries: [],
        rounds: 0,
        matches: [],
        registered: false,
        canStart: false,
        champion: null,
      }
      tournaments.push(created)
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify(created),
      })
    }

    if (path === '/api/tournaments/e2e-tournament-1' && method === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(tournaments[0]),
      })
    }

    if (path === '/api/tournaments/players' && method === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      })
    }

    return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' })
  })

  await page.goto('/login')

  await page.getByLabel('Email').fill('admin@example.com')
  await page.getByLabel('Mot de passe').fill('change-me')
  await page.getByRole('button', { name: 'Se connecter' }).click()

  await expect(page.getByRole('heading', { name: 'Tournois' })).toBeVisible()

  const tournamentName = `Tournoi E2E ${Date.now()}`
  await page.getByLabel('Nom').fill(tournamentName)
  await page.getByRole('button', { name: 'Créer' }).click()

  await expect(page).toHaveURL(/\/tournaments\//)
  await expect(page.getByRole('heading', { name: tournamentName })).toBeVisible()
})
