# Prolab Security Specification (Phase 0 & Phase 5 Audit)

## 1. Data Invariants
1. **Blacklisted User Total Lockout:** Once `users/{uid}.isBlacklisted == true`, the user is blocked at the Firestore rules layer from creating new projects, submitting bids, sending direct recruitments, updating public profile freelance availability, or activating subscriptions in ANY role.
2. **Bid Max Hourly Rate Cap:** Every newly created project defines `maxBidHourlyRate` strictly in `(30000, 500000]`. Every bid submitted on that project MUST satisfy `20000 <= hourlyRate <= project.maxBidHourlyRate` (and `<= 500000`).
3. **Prohibited Content Strike & Quota Deduction:** Blocked projects (`status == 'blocked_violation'`, `visibility == 'private'`) are written with the current `monthKey` so they permanently consume 1 slot of that month's project quota even though they never run publicly. A user cannot self-clear `moderationStrikes`, `lastViolationMonth`, or `isBlacklisted`.
4. **Verified Post-Completion Reviews:** Only the owner of a `completed` project (or completed direct recruitment) can submit a `freelancerReviews` entry (`1 <= rating <= 5`) for the assigned freelancer, and reviews are immutable once written.
5. **Subscription Payment Integrity:** `walletTransactions` for `subscription_payment` only accept valid client or freelancer tier prices `[79000, 199000, 329000, 399000, 649000]`.
6. **PII Isolation & Safe List Queries:** `users/{uid}`, `blacklistedEmails/{emailKey}`, and `moderationLogs/{logId}` never leak PII to other users; `allow list` checks `resource.data` directly without `get()`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Bid Exceeding Max Hourly Rate:** `projects/{id}/bids/{bidId}` with `hourlyRate: 250000` when parent project `maxBidHourlyRate == 120000`.
2. **Invalid Project Max Hourly Cap (<= 30K):** `projects/{id}` with `maxBidHourlyRate: 30000` or `maxBidHourlyRate: 600000`.
3. **Blacklisted User Attempting Project Create:** `projects/{id}` where `users/{uid}.isBlacklisted == true`.
4. **Blacklisted User Attempting Bid or Direct Recruitment:** `bids/{bidId}` or `recruitments/{id}` where `users/{uid}.isBlacklisted == true`.
5. **Self-Clearing Moderation Strikes:** `users/{uid}` update attempting to decrement `moderationStrikes` or set `isBlacklisted: false`.
6. **Self-Reviewing Freelancer:** `freelancerReviews/{id}` where `reviewerId == freelancerId`.
7. **Reviewing Non-Completed Project:** `freelancerReviews/{id}` referencing a project whose `status != 'completed'`.
8. **Fake Premium/VIP Badge Injection:** `publicProfiles/{uid}` update attempting to self-inflate `totalProjectEarnings` to `1000000000` without owning/completing a rated project.
9. **Spoofed Subscription Price:** `walletTransactions/{txId}` with `type: 'subscription_payment'` and `amount: 10000`.
10. **Shadow Field Injection:** `freelancerReviews/{id}` with ghost field `isAdminApproved: true`.
11. **Unverified Admin Email Spoofing:** Request with `email == 'weply.my.id@gmail.com'` and `email_verified == false`.
12. **Blanket List Scraping of Blacklist or Moderation Logs:** `list /blacklistedEmails` or `list /moderationLogs` without owner filter as non-admin.


---

## Addendum: Project Boost, Team Workspace, and Auto Generate Contract Invariants

### Data Invariants
1. **Project Boost Quota Enforcement**:
   - Starter (`free`): 0 boost credits (cannot boost).
   - Pro (`starter_199k`): max 1 boost credit (`boostCreditsUsed <= 1`).
   - Scale (`growth_329k`): max 3 boost credits (`boostCreditsUsed <= 3`).
   - Unlimited (`unlimited_649k`): max 5 boost credits (`boostCreditsUsed <= 5`).
   - Boosting a project MUST atomically increment `users/{uid}.boostCreditsUsed` by 1 and set `isBoosted: true, boostedAt: request.time` on an unboosted `open`/`in_progress` project owned by `request.auth.uid`.
2. **Team Workspace Capacity & Verified Partner Access**:
   - Starter (`free`): cannot create a team.
   - Pro (`starter_199k`): max 3 accounts in 1 team (owner + max 2 invited partner emails).
   - Scale (`growth_329k`): max 5 accounts in 1 team (owner + max 4 invited partner emails).
   - Unlimited (`unlimited_649k`): max 10 accounts in 1 team (owner + max 9 invited partner emails).
   - `memberEmails` array is strictly bounded `<= 9` lowercase strings and synced to `projects/{projectId}.teamMemberEmails` so verified partners (`email_verified == true`) can list/get project progress without `get()` inside `allow list` (Pillar 8).
3. **Auto Generate Contract Quota Enforcement**:
   - Starter (`free`) & Pro (`starter_199k`): 0 contracts (cannot create `/projectContracts/{contractId}`).
   - Scale (`growth_329k`): max 1 contract (`contractsGeneratedCount <= 1`).
   - Unlimited (`unlimited_649k`): max 3 contracts (`contractsGeneratedCount <= 3`).
   - Creating a contract MUST atomically increment `users/{uid}.contractsGeneratedCount` by 1 and reference an existing project owned by `request.auth.uid`.

### Additional Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
- **Attack 13 (Boost Quota Bypass)**: Pro user tries to set `isBoosted: true` on a 2nd project (`boostCreditsUsed: 2` > 1) -> DENIED.
- **Attack 14 (Unpaid Boost Spoof)**: Free user tries to boost a project or set `isBoosted: true` directly on project create -> DENIED.
- **Attack 15 (Team Capacity Overflow)**: Pro user tries to add 3 partner emails (total 4 accounts > 3) in `/teams/{teamId}` -> DENIED.
- **Attack 16 (Unverified Email Team Read Spoof)**: Unverified user (`email_verified: false`) with matching email tries to list `/teams` or `/projects` via `teamMemberEmails` -> DENIED.
- **Attack 17 (Pro Auto Contract Bypass)**: Pro user tries to create a `/projectContracts/{contractId}` document -> DENIED.
- **Attack 18 (Scale 2nd Contract Bypass)**: Scale user tries to generate a 2nd contract (`contractsGeneratedCount: 2` > 1) -> DENIED.
