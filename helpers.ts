import { randomUUID } from 'node:crypto'
import { expect, type Page } from '@playwright/test'

export type TestUser = {
  username: string
  password: string
}

export async function createUser(page: Page): Promise<TestUser> {
  const username = `e2e_${randomUUID().replaceAll('-', '').slice(0, 16)}`
  const password = 'TestPassword123!'
  const response = await page.request.post(
    `${process.env.API_BASE_URL ?? 'http://localhost:4322'}/api/users/`,
    { data: { username, password } },
  )

  expect(response.status(), await response.text()).toBe(200)
  return { username, password }
}

export async function login(page: Page, user: TestUser): Promise<void> {
  await page.goto('/login', { waitUntil: 'networkidle' })
  await page.getByLabel('Username').fill(user.username)
  await page.getByLabel('Password').fill(user.password)
  await page.getByRole('button', { name: 'Login' }).click()
  await expect(page).toHaveURL(/\/(?:todos\/?)?$/)
}

export async function registerThroughUI(page: Page): Promise<TestUser> {
  const username = `e2e_${randomUUID().replaceAll('-', '').slice(0, 16)}`
  const password = 'TestPassword123!'

  await page.goto('/register', { waitUntil: 'networkidle' })
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Register' }).click()
  await expect(page).toHaveURL(/\/(?:todos\/?)?$/)
  return { username, password }
}
