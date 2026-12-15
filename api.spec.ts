import { expect, test } from '@playwright/test'
import { createTodoList, registerUser } from './helpers'

test('registers a user and accepts valid login credentials', async ({
  request,
}) => {
  const user = await registerUser(request)
  const response = await request.post('/api/users/login', {
    data: { username: user.username, password: user.password },
  })

  expect(response.status()).toBe(200)
  expect(await response.json()).toMatchObject({
    userId: user.userId,
    username: user.username,
  })
})

test('rejects invalid credentials and requests without authentication', async ({
  request,
}) => {
  const login = await request.post('/api/users/login', {
    data: { username: 'not-a-real-user', password: 'wrong-password' },
  })
  expect(login.status()).toBe(401)

  const lists = await request.get('/api/todo-lists/')
  expect(lists.status()).toBe(403)
})

test('creates, reads, updates, and deletes a todo list', async ({ request }) => {
  const user = await registerUser(request)
  const list = await createTodoList(request, user.accessToken)
  const headers = { Authorization: `Bearer ${user.accessToken}` }

  const allLists = await request.get('/api/todo-lists/', { headers })
  expect(allLists.status()).toBe(200)
  expect(await allLists.json()).toEqual(
    expect.arrayContaining([expect.objectContaining({ id: list.id })]),
  )

  const read = await request.get(`/api/todo-lists/${list.id}`, { headers })
  expect(read.status()).toBe(200)
  expect(await read.json()).toMatchObject({ id: list.id, name: list.name })

  const update = await request.put(`/api/todo-lists/${list.id}`, {
    headers,
    data: { name: 'Updated API list', description: 'Updated description' },
  })
  expect(update.status()).toBe(200)
  expect(await update.json()).toMatchObject({ name: 'Updated API list' })

  const deletion = await request.delete(`/api/todo-lists/${list.id}`, {
    headers,
  })
  expect(deletion.status()).toBe(200)
  expect(await deletion.json()).toBe(true)
})

test('creates, reads, completes, updates, and deletes a todo item', async ({
  request,
}) => {
  const user = await registerUser(request)
  const list = await createTodoList(request, user.accessToken)
  const headers = { Authorization: `Bearer ${user.accessToken}` }
  const endpoint = `/api/todo-lists/${list.id}/todos`

  const creation = await request.post(endpoint, {
    headers,
    data: { description: 'Write API tests' },
  })
  expect(creation.status()).toBe(200)
  const item = await creation.json()
  expect(item).toMatchObject({ description: 'Write API tests', completed: false })

  const read = await request.get(endpoint, { headers })
  expect(read.status()).toBe(200)
  expect(await read.json()).toEqual(
    expect.arrayContaining([expect.objectContaining({ id: item.id })]),
  )

  const update = await request.put(`${endpoint}/${item.id}`, {
    headers,
    data: { description: 'Write reliable API tests', completed: true },
  })
  expect(update.status()).toBe(200)
  expect(await update.json()).toMatchObject({
    description: 'Write reliable API tests',
    completed: true,
  })

  const deletion = await request.delete(`${endpoint}/${item.id}`, { headers })
  expect(deletion.status()).toBe(200)
  expect(await deletion.json()).toBe(true)
})

test('does not let a user update a todo item through a different list', async ({
  request,
}) => {
  const owner = await registerUser(request, 'owner')
  const otherUser = await registerUser(request, 'other')
  const privateList = await createTodoList(request, owner.accessToken)
  const otherList = await createTodoList(request, otherUser.accessToken)
  const ownerHeaders = { Authorization: `Bearer ${owner.accessToken}` }
  const otherHeaders = { Authorization: `Bearer ${otherUser.accessToken}` }

  const creation = await request.post(
    `/api/todo-lists/${privateList.id}/todos`,
    {
      headers: ownerHeaders,
      data: { description: 'Private task' },
    },
  )
  expect(creation.status()).toBe(200)
  const item = await creation.json()

  const update = await request.put(
    `/api/todo-lists/${otherList.id}/todos/${item.id}`,
    {
      headers: otherHeaders,
      data: { description: 'Unauthorized change' },
    },
  )
  expect(update.status()).toBe(404)

  const original = await request.get(
    `/api/todo-lists/${privateList.id}/todos`,
    { headers: ownerHeaders },
  )
  expect(await original.json()).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ id: item.id, description: 'Private task' }),
    ]),
  )
})

test('does not let a user clone a private list they cannot access', async ({
  request,
}) => {
  const owner = await registerUser(request, 'owner')
  const otherUser = await registerUser(request, 'other')
  const privateList = await createTodoList(request, owner.accessToken)

  const clone = await request.post(
    `/api/todo-lists/${privateList.id}/clone`,
    {
      headers: { Authorization: `Bearer ${otherUser.accessToken}` },
      data: { name: 'Unauthorized copy' },
    },
  )
  expect(clone.status()).toBe(404)
})

test('attributes a shared-list clone to the user who created the clone', async ({
  request,
}) => {
  const owner = await registerUser(request, 'owner')
  const recipient = await registerUser(request, 'recipient')
  const list = await createTodoList(request, owner.accessToken, 'Shared source')
  const rolesResponse = await request.get('/api/todo-lists/roles')
  expect(rolesResponse.status()).toBe(200)
  const roles = (await rolesResponse.json()) as Array<{
    id: number
    name: string
  }>
  const editorRole = roles.find((role) => role.name === 'editor')
  expect(editorRole).toBeDefined()

  const sharing = await request.post(`/api/todo-lists/${list.id}/share`, {
    headers: { Authorization: `Bearer ${owner.accessToken}` },
    data: { user_ids: [recipient.userId], role_id: editorRole!.id },
  })
  expect(sharing.status()).toBe(200)

  const clone = await request.post(`/api/todo-lists/${list.id}/clone`, {
    headers: { Authorization: `Bearer ${recipient.accessToken}` },
    data: { name: 'Recipient clone' },
  })
  expect(clone.status()).toBe(200)
  expect(await clone.json()).toMatchObject({
    name: 'Recipient clone',
    author: { id: recipient.userId, username: recipient.username },
  })
})
