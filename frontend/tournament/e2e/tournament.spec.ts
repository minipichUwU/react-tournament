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
        body: JSON.stringify({ token: 'e2e-token', user: adminUser }),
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
        body: JSON.stringify({ content: tournaments, totalElements: tournaments.length }),
      })
    }

    if (path === '/api/tournaments' && method === 'POST') {
      const body = req.postDataJSON() as { name: string; maxParticipants?: number }
      const created = {
        id: 'e2e-tournament-1',
        name: body.name,
        status: 'OPEN',
        maxParticipants: body.maxParticipants ?? 8,
        participants: [],
        matches: [],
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
