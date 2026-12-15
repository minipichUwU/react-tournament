import { expect, test } from '@playwright/test'

const regularUser = {
  id: 'user-alice',
  email: 'alice@example.com',
  displayName: 'Alice Martin',
  role: 'USER',
  enabled: true,
}

test('redirects unauthenticated user to /login', async ({ page }) => {
  await page.goto('/matches')
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible()
})

test('shows error alert on invalid credentials', async ({ page }) => {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url())
    if (url.pathname === '/api/auth/login' && route.request().method() === 'POST') {
      return route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ code: 'INVALID_CREDENTIALS', message: 'Identifiants invalides' }),
      })
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' })
  })

  await page.goto('/login')
  await page.getByLabel('Email').fill('wrong@example.com')
  await page.getByLabel('Mot de passe').fill('badpass')
  await page.getByRole('button', { name: 'Se connecter' }).click()

  await expect(page.getByText('Identifiants invalides')).toBeVisible()
  await expect(page).toHaveURL(/\/login$/)
})

test('non-admin user cannot see or access /users', async ({ page }) => {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url())
    const method = route.request().method()

    if (url.pathname === '/api/auth/login' && method === 'POST') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'user-access',
          refreshToken: 'user-refresh',
          user: regularUser,
        }),
      })
    }
    if (url.pathname === '/api/tournaments' && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' })
  })

  await page.goto('/login')
  await page.getByLabel('Email').fill('alice@example.com')
  await page.getByLabel('Mot de passe').fill('alice123')
  await page.getByRole('button', { name: 'Se connecter' }).click()

  await expect(page.getByRole('heading', { name: 'Tournois' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Utilisateurs' })).toHaveCount(0)

  await page.evaluate(() => {
    window.history.pushState({}, '', '/users')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  await expect(page).toHaveURL(/\/$/)
})

test('automatically refreshes expired token on 401 and retries request', async ({ page }) => {
  let refreshCount = 0
  let retriedWithFreshToken = false

  await page.route('**/api/**', async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const method = req.method()

    if (url.pathname === '/api/auth/login' && method === 'POST') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'expired-access',
          refreshToken: 'valid-refresh',
          user: regularUser,
        }),
      })
    }

    if (url.pathname === '/api/auth/refresh' && method === 'POST') {
      refreshCount += 1
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'fresh-access',
          refreshToken: 'fresh-refresh',
          user: regularUser,
        }),
      })
    }

    if (url.pathname === '/api/tournaments' && method === 'GET') {
      const auth = req.headers()['authorization']
      if (auth === 'Bearer expired-access') {
        return route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ code: 'TOKEN_EXPIRED', message: 'Token expired' }),
        })
      }
      if (auth === 'Bearer fresh-access') {
        retriedWithFreshToken = true
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 't-1',
            name: 'Coupe de Printemps',
            format: 'SINGLE_ELIMINATION',
            mode: 'SINGLES',
            status: 'REGISTRATION',
            registrationDeadline: '2026-12-31T18:00:00Z',
            organizerId: 'user-alice',
            organizerName: 'Alice Martin',
            entries: 4,
            registered: false,
          },
        ]),
      })
    }

    return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' })
  })

  await page.goto('/login')
  await page.getByLabel('Email').fill('alice@example.com')
  await page.getByLabel('Mot de passe').fill('alice123')
  await page.getByRole('button', { name: 'Se connecter' }).click()

  await expect(page.getByText('Coupe de Printemps')).toBeVisible()
  expect(refreshCount).toBe(1)
  expect(retriedWithFreshToken).toBe(true)
})

test('logs out cleanly and calls /api/auth/logout', async ({ page }) => {
  let logoutCalled = false

  await page.route('**/api/**', async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const method = req.method()

    if (url.pathname === '/api/auth/login' && method === 'POST') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'access-1',
          refreshToken: 'refresh-1',
          user: regularUser,
        }),
      })
    }

    if (url.pathname === '/api/auth/logout' && method === 'POST') {
      logoutCalled = true
      return route.fulfill({ status: 204, body: '' })
    }

    if (url.pathname === '/api/tournaments' && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    }

    return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' })
  })

  await page.goto('/login')
  await page.getByLabel('Email').fill('alice@example.com')
  await page.getByLabel('Mot de passe').fill('alice123')
  await page.getByRole('button', { name: 'Se connecter' }).click()

  await expect(page.getByRole('heading', { name: 'Tournois' })).toBeVisible()
  await page.getByRole('button', { name: 'Déconnexion' }).click()

  await expect(page).toHaveURL(/\/login$/)
  expect(logoutCalled).toBe(true)
})
