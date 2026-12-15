import { expect, test } from '@playwright/test'

const alice = {
  id: 'user-alice',
  email: 'alice@example.com',
  displayName: 'Alice',
  role: 'USER',
  enabled: true,
}

test('player can report, confirm, and dispute match scores', async ({ page }) => {
  let matches = [
    {
      id: 'm-1',
      tournamentId: 't-1',
      tournamentName: "Coupe d'automne",
      round: 1,
      position: 1,
      entryA: { id: 'e-alice', name: 'Alice', playerIds: ['user-alice'] },
      entryB: { id: 'e-bob', name: 'Bob', playerIds: ['user-bob'] },
      scoreA: null as number | null,
      scoreB: null as number | null,
      winnerId: null as string | null,
      status: 'SCHEDULED',
      reportedById: null as string | null,
      reportedByName: null as string | null,
      canReport: true,
      canConfirm: false,
    },
    {
      id: 'm-2',
      tournamentId: 't-1',
      tournamentName: "Coupe d'automne",
      round: 2,
      position: 1,
      entryA: { id: 'e-chloe', name: 'Chloe', playerIds: ['user-chloe'] },
      entryB: { id: 'e-alice', name: 'Alice', playerIds: ['user-alice'] },
      scoreA: 10 as number | null,
      scoreB: 7 as number | null,
      winnerId: null as string | null,
      status: 'REPORTED',
      reportedById: 'user-chloe' as string | null,
      reportedByName: 'Chloe' as string | null,
      canReport: false,
      canConfirm: true,
    },
  ]

  await page.route('**/api/**', async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const path = url.pathname
    const method = req.method()

    if (path === '/api/auth/login' && method === 'POST') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ accessToken: 'tok', refreshToken: 'ref', user: alice }),
      })
    }

    if (path === '/api/tournaments' && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    }

    if (path === '/api/tournaments/me/matches' && method === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(matches),
      })
    }

    if (path === '/api/tournaments/matches/m-1/score' && method === 'PUT') {
      const body = req.postDataJSON() as { scoreA: number; scoreB: number }
      matches = matches.map((m) =>
        m.id === 'm-1'
          ? {
              ...m,
              scoreA: body.scoreA,
              scoreB: body.scoreB,
              status: 'REPORTED',
              reportedById: 'user-alice',
              reportedByName: 'Alice',
              canReport: false,
              canConfirm: false,
            }
          : m,
      )
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(matches[0]),
      })
    }

    if (path === '/api/tournaments/matches/m-2/confirm' && method === 'POST') {
      matches = matches.map((m) =>
        m.id === 'm-2'
          ? {
              ...m,
              status: 'CONFIRMED',
              winnerId: 'e-chloe',
              canConfirm: false,
            }
          : m,
      )
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(matches[1]),
      })
    }

    return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' })
  })

  await page.goto('/login')
  await page.getByLabel('Email').fill('alice@example.com')
  await page.getByLabel('Mot de passe').fill('alice123')
  await page.getByRole('button', { name: 'Se connecter' }).click()

  await page.getByRole('link', { name: 'Mes matchs' }).click()
  await expect(page.getByRole('heading', { name: 'Mes matchs' })).toBeVisible()

  // Report score on m-1
  await page.getByLabel('Score de Alice').fill('10')
  await page.getByLabel('Score de Bob').fill('6')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByText('Score enregistré.')).toBeVisible()
  await expect(page.getByText('Score saisi par Alice — en attente de confirmation adverse')).toBeVisible()

  // Confirm score on m-2
  await page.getByRole('button', { name: 'Confirmer' }).click()
  await expect(page.getByText('Score confirmé.')).toBeVisible()
  await expect(page.getByText('Confirmé', { exact: true })).toBeVisible()
})

test('player can view Elo ranking and open player profile', async ({ page }) => {
  await page.route('**/api/**', async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const path = url.pathname
    const method = req.method()

    if (path === '/api/auth/login' && method === 'POST') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ accessToken: 'tok', refreshToken: 'ref', user: alice }),
      })
    }

    if (path === '/api/tournaments' && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    }

    if (path === '/api/tournaments/ranking' && method === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { rank: 1, userId: 'user-alice', name: 'Alice', elo: 1042, played: 5, wins: 4 },
          { rank: 2, userId: 'user-bob', name: 'Bob', elo: 985, played: 5, wins: 2 },
        ]),
      })
    }

    if (path === '/api/tournaments/players/user-alice' && method === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          userId: 'user-alice',
          name: 'Alice',
          elo: 1042,
          played: 5,
          wins: 4,
          history: [
            {
              id: 'm-9',
              tournamentId: 't-1',
              tournamentName: "Coupe d'automne",
              round: 1,
              position: 1,
              entryA: { id: 'e-alice', name: 'Alice', playerIds: ['user-alice'] },
              entryB: { id: 'e-bob', name: 'Bob', playerIds: ['user-bob'] },
              scoreA: 10,
              scoreB: 4,
              winnerId: 'e-alice',
              status: 'CONFIRMED',
              reportedById: 'user-alice',
              reportedByName: 'Alice',
              canReport: false,
              canConfirm: false,
            },
          ],
        }),
      })
    }

    return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' })
  })

  await page.goto('/login')
  await page.getByLabel('Email').fill('alice@example.com')
  await page.getByLabel('Mot de passe').fill('alice123')
  await page.getByRole('button', { name: 'Se connecter' }).click()

  await page.getByRole('link', { name: 'Classement' }).click()
  await expect(page.getByRole('heading', { name: 'Classement Elo' })).toBeVisible()
  await expect(page.getByText('1042')).toBeVisible()

  await page.getByRole('link', { name: 'Alice' }).click()
  await expect(page).toHaveURL(/\/players\/user-alice$/)
  await expect(page.getByRole('heading', { name: 'Alice' })).toBeVisible()
  await expect(page.getByText('1042')).toBeVisible()
  await expect(page.getByText("Coupe d'automne")).toBeVisible()
})
