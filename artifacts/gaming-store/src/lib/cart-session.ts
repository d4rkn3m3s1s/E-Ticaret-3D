import { v4 as uuidv4 } from "uuid";

export const getSessionId = (): string => {
  if (typeof window === "undefined") return uuidv4();
  
  let sessionId = localStorage.getItem("cart_session_id");
  if (!sessionId) {
    sessionId = uuidv4();
    localStorage.setItem("cart_session_id", sessionId);
  }
  return sessionId;
};
