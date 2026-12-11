import { expect, test } from '@playwright/test'

test('admin can log in and create a tournament', async ({ page }) => {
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
