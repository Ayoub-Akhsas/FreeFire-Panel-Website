import jwt from "jsonwebtoken";
import { z } from "zod";

const JwtPayloadSchema = z.object({
  sub: z.string(),
  email: z.string().email(),
  name: z.string().optional(),
});

export type AuthUser = z.infer<typeof JwtPayloadSchema> & { sub: string };

function mustGetJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Missing JWT_SECRET");
  return secret;
}

export function signAccessToken(user: { id: string; email: string; name?: string | null }) {
  const secret = mustGetJwtSecret();
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name ?? undefined },
    secret,
    { expiresIn: "7d" },
  );
}

export function verifyAccessToken(token: string): AuthUser {
  const secret = mustGetJwtSecret();
  const decoded = jwt.verify(token, secret);
  const parsed = JwtPayloadSchema.safeParse(decoded);
  if (!parsed.success) throw new Error("Invalid token payload");
  return parsed.data as AuthUser;
}

