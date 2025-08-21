// token.ts
let accessToken = null;

export function getAccessToken() {
  return accessToken;
}
export function setAccessToken(tok) {
  accessToken = tok;
}
export function clearTokens() {
  accessToken = null;
}