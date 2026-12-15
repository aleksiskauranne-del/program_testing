import { expect, test } from '@playwright/test'
import { createUser, login, registerThroughUI } from './helpers'

test('@smoke registers an account through the user interface', async ({
  page,
}) => {
  const user = await registerThroughUI(page)
  await expect(page.getByRole('heading', { name: 'My todo lists' })).toBeVisible()
  await expect(page.getByText(user.username)).toBeVisible()
})

test('@smoke rejects an invalid login and accepts a valid one', async ({
  page,
}) => {
  const user = await createUser(page)

  await page.goto('/login', { waitUntil: 'networkidle' })
  await page.getByLabel('Username').fill(user.username)
  await page.getByLabel('Password').fill('incorrect-password')
  await page.getByRole('button', { name: 'Login' }).click()
  await expect(page.locator('#login-form-error')).toContainText(
    'Incorrect username or password',
  )

  await page.getByLabel('Password').fill(user.password)
  await page.getByRole('button', { name: 'Login' }).click()
  await expect(page).toHaveURL(/\/(?:todos\/?)?$/)
  await page.getByRole('link', { name: 'Logout' }).click()
  await expect(page).toHaveURL(/\/login\/?$/)
})

test('@smoke creates, edits, and deletes a todo list', async ({ page }) => {
  const user = await createUser(page)
  await login(page, user)

  await page.getByRole('button', { name: 'New todo list' }).click()
  await page.getByLabel('Name').fill('Project list')
  await page.getByLabel('Description').fill('Initial description')
  await page.getByRole('button', { name: 'Create' }).click()
  await expect(page.getByRole('link', { name: /Project list/ })).toBeVisible()

  await page.getByRole('button', { name: 'Edit list Project list' }).click()
  await page.getByLabel('Name').fill('Updated project list')
  await page.getByRole('button', { name: 'Save list' }).click()
  await expect(
    page.getByRole('link', { name: /Updated project list/ }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Delete list Updated project list' }).click()
  await expect(
    page.getByRole('link', { name: /Updated project list/ }),
  ).not.toBeVisible()
})

test('@smoke creates, edits, completes, and deletes a todo task', async ({
  page,
}) => {
  const user = await createUser(page)
  await login(page, user)

  await page.getByRole('button', { name: 'New todo list' }).click()
  await page.getByLabel('Name').fill('Task list')
  await page.getByRole('button', { name: 'Create' }).click()
  await page.getByRole('link', { name: /Task list/ }).click()
  await expect(page.getByRole('heading', { name: 'Task list' })).toBeVisible()

  await page.getByRole('button', { name: 'New task' }).click()
  await page.getByLabel('Description').fill('Write test cases')
  await page.getByRole('button', { name: 'Create' }).click()
  const task = page.getByText('Write test cases', { exact: true })
  await expect(task).toBeVisible()

  await page.getByRole('button', { name: 'Edit task Write test cases' }).click()
  await page.locator('textarea[name="description"]').fill('Write clear test cases')
  await page.getByRole('button', { name: 'Save task' }).click()
  const updatedTask = page.getByText('Write clear test cases', { exact: true })
  await expect(updatedTask).toBeVisible()

  await updatedTask.click()
  await expect(updatedTask.locator('xpath=..')).toHaveCSS(
    'text-decoration-line',
    'line-through',
  )

  await page.getByRole('button', { name: 'Delete task Write clear test cases' }).click()
  await expect(updatedTask).not.toBeVisible()
})

test('clones a todo list and displays the copy', async ({ page }) => {
  const user = await createUser(page)
  await login(page, user)

  await page.getByRole('button', { name: 'New todo list' }).click()
  await page.getByLabel('Name').fill('Source list')
  await page.getByRole('button', { name: 'Create' }).click()
  await page.getByRole('button', { name: 'Clone list Source list' }).click()
  await expect(page.getByRole('link', { name: /Source list \(cloned\)/ })).toBeVisible()
})

test('shares a list with another user who can open it', async ({ page }) => {
  const owner = await createUser(page)
  const recipient = await createUser(page)
  const listName = 'Shared acceptance list'
  const apiBase = process.env.API_BASE_URL ?? 'http://localhost:4322'
  const ownerLogin = await page.request.post(`${apiBase}/api/users/login`, {
    data: { username: owner.username, password: owner.password },
  })
  const ownerAuth = await ownerLogin.json()
  const createdList = await page.request.post(`${apiBase}/api/todo-lists/`, {
    headers: { Authorization: `Bearer ${ownerAuth.accessToken}` },
    data: { name: listName, description: 'Shared through the UI' },
  })
  expect(createdList.status(), await createdList.text()).toBe(200)

  await login(page, owner)
  await page.getByRole('link', { name: new RegExp(listName) }).click()
  await page.getByRole('button', { name: 'Share', exact: true }).click()
  await page.getByLabel('Add users').fill(recipient.username)
  await page.getByText(recipient.username, { exact: true }).last().click()
  await page.getByRole('button', { name: 'share', exact: true }).click()
  await expect(page.getByText('Todo list shared successfully')).toBeVisible()

  await page.getByRole('link', { name: 'Logout' }).click()
  await login(page, recipient)
  await page.getByRole('link', { name: new RegExp(listName) }).click()
  await expect(
    page.getByRole('heading', { name: new RegExp(listName) }),
  ).toBeVisible()
})
