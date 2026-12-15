# Bug report 2 — A user can clone a private list they cannot access

**Area:** API authorization  
**Affected endpoint:** `POST /api/todo-lists/{todo_list_id}/clone`  
**Affected build:** Upstream source commit
`ca717e0cee48d9495dd538acd39d7ab2ce81cd8f`  
**Status:** Fixed in this package; regression coverage is in
`backend/api-tests/api.spec.ts`.

## Steps to reproduce on the original source

1. Register User A and User B.
2. As User A, create a private list and note its ID.
3. As User B, send an authenticated `POST` request to
   `/api/todo-lists/{user_a_list_id}/clone` with
   `{"name":"Unauthorized copy"}`.
4. Check the response and User B's list collection.

## Expected result

The API rejects the request because User B has no access to User A's private
list, and no copy is created.

## Actual behavior before the fix

The clone service loaded the source list without filtering by the requesting
user. A caller who knew or guessed a private list ID could clone that list and
its todo items.

## Fix and regression check

The source-list lookup now includes the requesting user's ID. The API test
asserts that an inaccessible list returns `404`.
