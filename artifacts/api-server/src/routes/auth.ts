import { Router, type IRouter } from "express";
import crypto from "crypto";

const router: IRouter = Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "tekden2024";
const SESSION_SECRET = process.env.SESSION_SECRET ?? "tekden-secret-key";

function makeToken(password: string): string {
  return crypto.createHmac("sha256", SESSION_SECRET).update(password).digest("hex");
}

export const ADMIN_TOKEN = makeToken(ADMIN_PASSWORD);

// POST /admin/auth/login
router.post("/admin/auth/login", (req, res): void => {
  const { password } = req.body ?? {};
  if (!password) { res.status(400).json({ error: "Şifre gerekli" }); return; }
  if (password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Yanlış şifre" });
    return;
  }
  res.json({ ok: true, token: ADMIN_TOKEN });
});

// GET /admin/auth/me
router.get("/admin/auth/me", (req, res): void => {
  const token = req.headers["x-admin-token"];
  if (token !== ADMIN_TOKEN) { res.status(401).json({ error: "Yetkisiz" }); return; }
  res.json({ ok: true, role: "admin", username: "Tekden Admin" });
});

export default router;
