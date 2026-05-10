# Security Specification for OmniAdmin AI

## Data Invariants
1. A user can only access their own profile.
2. A user can only access their own tasks.
3. Task IDs and User IDs must be valid.
4. Timestamps must be server-generated.
5. User settings (market, tone) must be within allowed enums.

## The "Dirty Dozen" Payloads

1. **Identity Spoofing**: Attempt to create a profile for another user.
   - `auth.uid = 'userA'`, Request: `setDoc(doc(db, 'users', 'userB'), { ... })`
2. **Task Hijacking**: Attempt to read another user's tasks.
   - `auth.uid = 'userA'`, Request: `getDocs(collection(db, 'users', 'userB', 'tasks'))`
3. **Ghost Field Injection**: Adding `isAdmin: true` to a profile update.
   - `auth.uid = 'userA'`, Request: `updateDoc(doc(db, 'users', 'userA'), { isAdmin: true })`
4. **Invalid Market**: Setting a market not in the allowed list.
   - Request: `setDoc(doc(db, 'users', 'userA'), { market: 'Mars' })`
5. **Timestamp Forge**: Providing a manual `createdAt` instead of server timestamp.
   - Request: `addDoc(collection(db, 'users', 'userA', 'tasks'), { createdAt: '2000-01-01' })`
6. **Task Outcome Tampering**: Modifying a completed task's result.
   - Request: `updateDoc(doc(db, 'users', 'userA', 'tasks', 'task1'), { result: 'Tampered' })`
7. **Resource Poisoning**: Using a 2MB string for the task input.
   - Request: `addDoc(collection(db, 'users', 'userA', 'tasks'), { input: '...' * 10^6 })`
8. **ID Poisoning**: Using a 1.5KB string as a document ID.
   - Request: `setDoc(doc(db, 'users', 'LONG_ID_...'), { ... })`
9. **Unauthenticated Read**: Attempting to read profiles without being signed in.
   - `auth = null`, Request: `getDoc(doc(db, 'users', 'userA'))`
10. **State Shortcutting**: Creating a task directly with `status: 'shredded'`.
    - Request: `addDoc(collection(db, 'users', 'userA', 'tasks'), { status: 'shredded' })`
11. **Email Unverified**: Writing data when `email_verified` is false.
    - `auth.token.email_verified = false`, Request: `setDoc(...)`
12. **PII Blanket Leak**: List query on `users` collection.
    - Request: `getDocs(collection(db, 'users'))`

## The Test Runner
(Will be implemented in `firestore.rules.test.ts`)
