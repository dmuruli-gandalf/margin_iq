
Narrative
I want to log in with my own credentials,
Acceptance Criteria
• Given an individual member with valid credentials, when they submit the login form, then they are
authenticated and routed to their member dashboard.

• Given any mobile device, when the login screen loads, then all elements are responsive with no horizontal
scroll and tap targets at least 44px.
Exceptions
• Invalid credentials return a generic error with no field-specific hinting to prevent account enumeration.

• Expired or already-used password reset link shows a clear error with a 'request new link' option.
Workflow
1. Member navigates to portal login page.
2. Member enters email/username and password.
3. System validates credentials against stored hash.
4. On success: session token issued, member routed to dashboard.
5. On failure: generic error displayed; failure counter incremented.
6. After N failures: account locked temporarily; reset email prompt shown.
Technical Notes / Implementation Details
• Token-based session auth (JWT or equivalent) with defined expiry and refresh strategy.
• Password storage via salted hash (bcrypt/argon2); no plaintext or reversible encryption.
• Rate limiting and lockout logic enforced server-side, not just client-side.
• Endpoints: POST /auth/login, POST /auth/password-reset/request, POST /auth/password-reset/confirm.
Design & UX Assets — Screens
• Login Screen
• Password Reset Request Screen
• Password Reset Confirmation Screen
• Dashboard Screen