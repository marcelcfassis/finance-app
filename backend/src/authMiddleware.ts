import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : undefined;
  const secret = process.env.JWT_SECRET;

  if (!token || !secret) {
    res.status(401).json({ code: "UNAUTHORIZED", message: "missing token" });
    return;
  }

  try {
    const payload = jwt.verify(token, secret) as { sub: string };
    res.locals.userId = Number(payload.sub);
    next();
  } catch {
    res.status(401).json({ code: "UNAUTHORIZED", message: "invalid token" });
  }
}
