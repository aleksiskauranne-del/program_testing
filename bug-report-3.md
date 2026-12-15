# Bug report 3 — Cloned lists can identify the wrong owner

**Area:** Todo-list cloning / response correctness  
**Affected endpoint:** `POST /api/todo-lists/{todo_list_id}/clone`  
**Affected build:** Upstream source commit
`ca717e0cee48d9495dd538acd39d7ab2ce81cd8f`  
**Status:** Fixed in this package; regression coverage is in
`backend/api-tests/api.spec.ts`.

## Steps to reproduce on the original source

1. Register User A and User B.
2. As User A, create a list and share it with User B.
3. As User B, clone the shared list with the name `Recipient clone`.
4. Inspect the clone response's `author.id` and `author.username` fields.

## Expected result

Both author fields identify User B, who owns the newly created clone.

## Actual behavior before the fix

The clone response used the new owner's ID but copied the source list owner's
username. The response could therefore report one person's ID and another
person's name until the list was fetched again.

## Fix and regression check

The service returns the DTO produced when creating the clone, which contains
the new owner's identity. The API test verifies both fields against User B.
