import { expect, test } from '@playwright/test'

test('admin can list, create, update, and delete users', async ({ page }) => {
  const adminUser = {
    id: 'user-admin',
    email: 'admin@example.com',
    displayName: 'Admin',
    role: 'ADMIN',
    enabled: true,
  }

  let users = [
    adminUser,
    {
      id: 'user-bob',
      email: 'bob@example.com',
      displayName: 'Bob',
      role: 'USER',
      enabled: true,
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
        body: JSON.stringify({
          accessToken: 'admin-access',
          refreshToken: 'admin-refresh',
          user: adminUser,
        }),
      })
    }

    if (path === '/api/tournaments' && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    }

    if (path === '/api/users' && method === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ content: users, totalElements: users.length }),
      })
    }

    if (path === '/api/users' && method === 'POST') {
      const body = req.postDataJSON() as { email: string; displayName: string; role: string }
      const created = {
        id: `user-${users.length + 1}`,
        email: body.email,
        displayName: body.displayName,
        role: body.role,
        enabled: true,
      }
      users = [...users, created]
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify(created),
      })
    }

    if (path.startsWith('/api/users/') && method === 'PUT') {
      const id = path.split('/').pop()!
      const body = req.postDataJSON() as {
        email: string
        displayName: string
        role: string
        enabled: boolean
      }
      users = users.map((u) => (u.id === id ? { ...u, ...body } : u))
      const updated = users.find((u) => u.id === id)
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(updated),
      })
    }

    if (path.startsWith('/api/users/') && method === 'DELETE') {
      const id = path.split('/').pop()!
      users = users.filter((u) => u.id !== id)
      return route.fulfill({ status: 204, body: '' })
    }

    return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' })
  })

  await page.goto('/login')
  await page.getByLabel('Email').fill('admin@example.com')
  await page.getByLabel('Mot de passe').fill('admin123')
  await page.getByRole('button', { name: 'Se connecter' }).click()

  await page.getByRole('link', { name: 'Utilisateurs' }).click()
  await expect(page.getByRole('heading', { name: 'Utilisateurs' })).toBeVisible()
  await expect(page.getByText('bob@example.com')).toBeVisible()

  // Create
  await page.getByLabel('Email').fill('chloe@example.com')
  await page.getByLabel('Nom affiché').fill('Chloe')
  await page.getByLabel('Mot de passe').fill('chloe123')
  await page.getByRole('button', { name: 'Créer' }).click()

  await expect(page.getByText('Utilisateur créé.')).toBeVisible()
  await expect(page.getByText('chloe@example.com')).toBeVisible()

  // Update Chloe
  const chloeCard = page.locator('.card', { hasText: 'chloe@example.com' })
  await chloeCard.getByRole('button', { name: 'Modifier' }).click()
  await expect(page.getByRole('heading', { name: 'Modifier chloe@example.com' })).toBeVisible()
  await page.getByLabel('Nom affiché').fill('Chloe Updated')
  await page.getByRole('button', { name: 'Enregistrer' }).click()

  await expect(page.getByText('Utilisateur mis à jour.')).toBeVisible()
  await expect(page.getByText('Chloe Updated')).toBeVisible()

  // Delete Chloe
  const updatedChloeCard = page.locator('.card', { hasText: 'Chloe Updated' })
  await updatedChloeCard.getByRole('button', { name: 'Supprimer' }).click()

  await expect(page.getByText('Utilisateur Chloe Updated supprimé.')).toBeVisible()
  await expect(page.getByText('chloe@example.com')).toHaveCount(0)
})
