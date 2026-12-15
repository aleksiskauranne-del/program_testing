import { randomUUID } from 'node:crypto'
import { expect, type APIRequestContext } from '@playwright/test'

export type TestUser = {
  userId: number
  username: string
  password: string
  accessToken: string
  refreshToken: string
}

export async function registerUser(
  request: APIRequestContext,
  prefix = 'api',
): Promise<TestUser> {
  const username = `${prefix}_${randomUUID().replaceAll('-', '').slice(0, 16)}`
  const password = 'TestPassword123!'
  const response = await request.post('/api/users/', {
    data: { username, password },
  })

  expect(response.status()).toBe(200)
  return { ...(await response.json()), username, password }
}

export async function createTodoList(
  request: APIRequestContext,
  accessToken: string,
  name = `Test list ${randomUUID().slice(0, 8)}`,
) {
  const response = await request.post('/api/todo-lists/', {
    headers: { Authorization: `Bearer ${accessToken}` },
    data: { name, description: 'Created by the automated test suite' },
  })

  expect(response.status()).toBe(200)
  return response.json()
}
