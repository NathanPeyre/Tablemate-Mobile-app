# Security Specification for Tablemate

## Data Invariants
1. A user can only edit their own profile.
2. Only the host can edit or delete an event.
3. Users can only join events if there is space.
4. Users can only post reviews for existing games.
5. Users can only send messages in chats for events they are attending (optional, check logic). Actually, general discussion is open.
6. Identity (authorId, hostId, senderId) must match `request.auth.uid`.

## Dirty Dozen Payloads (Rejections)
1. Unauthorized update to another user's profile.
2. Creating an event with another person's UID as hostId.
3. Increasing your own `points` or `level` in user profile.
4. Joining an event by modifying the `attendees` array without going through a vetted logic (actually need to check how to secure array appends).
5. Deleting an event as a non-host.
6. Posting a review as someone else.
7. Injecting 1MB of text into a chat message.
8. Updating an immutable field like `createdAt`.
9. Changing the host of an event.
10. Creating a game review for a non-existent game (orphaned write).
11. Sending a message with a spoofed timestamp.
12. Creating an event with negative `maxPlayers`.
