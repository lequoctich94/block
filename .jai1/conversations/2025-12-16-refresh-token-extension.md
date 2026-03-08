# Conversation Log - Refresh token extension

## Context
- User asked to change refresh token expiry from 30 days to 1 year.
- Scope limited to updating AuthService constant.

## Steps
- Created task `extend-refresh-token-1-year`.
- Updated `REFRESH_TOKEN_EXPIRES_DAYS` to 365 in `src/services/authService.ts`.
- Noted access token remains 24h.

## Outcome
- Refresh tokens now expire after 365 days.



