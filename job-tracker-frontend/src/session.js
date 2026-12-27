/** The bearer token lives in local storage, so it is shared by every tab of this browser. */
const KEY = "token";
const ENDED = "session-ended";

export const getToken = () => localStorage.getItem(KEY);
export const saveToken = (token) => localStorage.setItem(KEY, token);
export const clearToken = () => localStorage.removeItem(KEY);

/** Called when the API no longer accepts the token. */
export function endSession() {
  clearToken();
  window.dispatchEvent(new Event(ENDED));
}

/** Tells the app when the token changes in another tab or stops working in this one. */
export function watchSession({ onChange, onEnded }) {
  window.addEventListener("storage", onChange);
  window.addEventListener(ENDED, onEnded);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(ENDED, onEnded);
  };
}
