# Bug report 1 — A todo item can be changed through an unrelated list

**Area:** API authorization  
**Affected endpoint:** `PUT /api/todo-lists/{todo_list_id}/todos/{todo_item_id}`  
**Affected build:** Upstream source commit
`ca717e0cee48d9495dd538acd39d7ab2ce81cd8f`  
**Status:** Fixed in this package; regression coverage is in
`backend/api-tests/api.spec.ts`.

## Steps to reproduce on the original source

1. Register User A and User B.
2. As User A, create a private list and a todo item in that list. Record the
   list and item IDs.
3. As User B, create a separate list and obtain a valid access token.
4. As User B, send an authenticated `PUT` request to
   `/api/todo-lists/{user_b_list_id}/todos/{user_a_item_id}` with
   `{"description":"Changed by another user"}`.
5. As User A, read the original item.

## Expected result

The API rejects the request because the item does not belong to User B's list;
the original item remains unchanged.

## Actual behavior before the fix

The controller authorized access to User B's list, then the service updated
the todo item using its ID alone. The route's list ID was not included in the
item lookup, so an item from another list could be changed.

## Fix and regression check

The service now scopes its item lookup to both the item ID and route list ID.
The API test asserts a `404` and verifies that the original item remains
unchanged.
