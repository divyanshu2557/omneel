# OMNEEL TECH PRIVATE LIMITED
The public website, OMNIX tour, community and account pages share a React entry point and load separate bundles. Deploy the entire `dist` directory, including `assets`. The Node and Vercel entry points share the MongoDB API. See [Vercel setup](VERCEL.md) for environment configuration.

## Private review
Use Node 24, npm ci and npm run dev. Open /login/ and choose Fill sample account then Log in. Sign out and choose Create account to try a fictional member. Demo data lasts in this tab. Never use real credentials in review mode. Demo permissions only simulate the production flow. Run `npm test` for TypeScript and the automated checks. Server tests use in-memory collections.

## Production
Use npm ci, npm run build and npm start on a Node host behind HTTPS with MongoDB network access. The server uses PORT or 3000. Never deploy a review build as production. Store MONGODB_URI, OWNER_EMAIL and a strong random OWNER_INITIAL_PASSWORD of at least 16 characters in host secrets. Do not prefix secrets with VITE_. Restrict the database user to the omneel database. The first startup provisions the owner before accepting requests. After successful sign-in remove OWNER_INITIAL_PASSWORD from the host. Keep OWNER_EMAIL fixed. Changing it does not migrate an existing owner.

All roles use /login/. A public signup creates only a member. The owner reviews early access applications, exports one page at a time, manages member access and edits website settings. Request approval records a decision only. Maintenance mode hides the homepage and pauses requests. It does not restrict access to static assets. Sessions expire after eight hours.

## Launch review
Verify signup, cookie handling, sign-out, suspension, request processing and site settings against a staging database. Signup, login and password recovery require emailed codes in production. Configure SMTP_HOST, SMTP_USER, SMTP_PASSWORD, MAIL_FROM and a random EMAIL_CODE_SECRET of at least 32 characters as server secrets. SMTP uses TLS on port 465. Test delivery before launch. Consider additional passkey protection for the owner. Set up abuse protection and consider proxy rate limits because this server counts requests by peer address. Confirm privacy and retention policy and product claims. Verify DNS and TLS for both hostnames and redirect the bare domain to www. Test a backup restore before using real records.

## Workspace update

After sign-in, the owner can open Members to grant or remove employee access. Verify who controls the account through a separate trusted channel first. Role changes invalidate server sessions. Self-registration never grants internal access. Add an Employees record with the same email to associate the employee profile. Offboarding requires removing the role or suspending the user in Members. Changing an HR record alone does not revoke access.

For private review, select Fill sample account to try the owner role. Use Fill employee sample after sign-out in the same tab to view the employee side. These are simulated roles, not an access control mechanism. Use only fictional data. The private preview is static and tab-local. Its changes do not carry over to MongoDB. npm run build generates the production build. Never use --mode review in production.

### Working flows

- Assign a task by account email. Link it to a project using the exact project title. The project card calculates progress from tasks marked Done. Keep project titles unique. Rename references manually if a project name changes.
- Workflows creates batches of assigned tasks from editable checklists. This is manual initiation. It does not send emails, deploy code or move funds.
- An employee can check in and out, submit leave and expenses, discuss topics, submit ideas, file support requests, review assignments and update task or training progress. Employee approval submissions always start in the initial status. A personal record is visible to the assigned email. Discussions, meetings and departments are team-wide. Published announcements, recognition and policies are employee-wide.
- Owners can approve requests, track applicants and members, control website content, manage projects and operations, search using Ctrl K, switch themes, filter records, export JSON, archive records and restore them. Activity shows up to 100 changes per workspace record. It is not an immutable security log. Account and website changes use separate routes.
- Finance uses manual INR entries. Cash flow counts received income and paid expenses only. Invoices and payroll are tracking records. They do not automatically post to cash flow. The runway calculator uses user-entered assumptions.
- 55 record types share a list, status board, editor and history. Some modules such as releases, certificates, infrastructure, recruitment, legal, research and IP are registers only. They do not perform underlying external actions. Do not upload sensitive personal, financial, legal or medical information into a demo. Never use Notes to store credentials.

### Deployment checks and remaining work

Run node --check server.mjs, node auth-test.mjs, node workspace-test.mjs, node mail-test.mjs, npm run build. The tests use in-memory doubles and pure logic. They do not certify a live MongoDB deployment. Test the staging database using two independent sessions. Check role changes, suspension, record ownership, concurrent edits, archives, restores and backups before real use. Restrict the MongoDB account to the required collections including workspace. Configure production logging, privacy safeguards, email verification, account recovery, MFA, backups and rate limits before onboarding staff. The app currently loads visible records in one request. Introduce server-side search, pagination and indexing before large-scale use.

Roadmap beyond this build includes granular custom roles, multi-approver policies, real-time chat and calls, connected payroll and payments, cloud storage, automated compliance and integrations, AI inference and executive briefings, external portals and mobile apps. No live third-party service is provisioned.

## Administration
Use a transaction-capable MongoDB replica set. In Onboarding choose a registered member, confirm their identity and offer acceptance, then activate them to create a profile with four tasks. Print generates a draft only. Members remains available for direct role changes. Website settings retains up to twelve earlier snapshots. In Events, use Sponsors to compare benefits, edit follow-ups and prepare messages. The team sends its own outreach. Review builds use fictional data only and skip email codes.

## Hosting an event

Use **Community → Community events** in the Super Admin or active PR workspace.

- For Unstop, leave **External registration** selected and supply the registration URL. This keeps registration and project data with Unstop.
- To host an event on OMNEEL, choose **Registration**, set a team limit from 1 to 12, fill in the brief and publish. Team limits default to four. Event dates and deadlines are informational. The organizer switches phases manually.
- Participants sign in through the shared login. Create a team for solo participation or share the private invite code with teammates. The captain can replace a code. Members can leave during registration. A captain can withdraw an empty team.
- Select **Submissions** to freeze the roster and accept an HTTPS project link, title and summary from each captain. Move to **Judging** to close submissions.
- Super Admin opens **Event teams** to inspect entries, assign scores from 0 to 100 and provide feedback. Select **Results** on the event and confirm to release feedback privately to each team. Keep the event published while members need access to results. Closing a listing hides the event and preserves registrations.

The authenticated `/api/teams` handler uses the `event_teams` collection. A unique compound index on event and members enforces one team per participant per event. Updates check the previous revision. Only the organizer account can retrieve full rosters or grade projects. Public listings contain no team data.

Before launch, verify the organizer and two separate participant accounts against a staging Atlas database. Check duplicate joins, invite replacement, phase changes, project revisions, score release and access after closing an event. Confirm the application can create indexes in the staging database.
