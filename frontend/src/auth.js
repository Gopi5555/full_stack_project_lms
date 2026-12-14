export function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

// <video> and <a> tags cannot send headers, so media URLs carry a read-only token
export const mediaQuery = () =>
  `?token=${encodeURIComponent(getUser()?.mediaToken ?? "")}`;
