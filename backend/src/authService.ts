import bcrypt from "bcrypt";
import { createUser, findUserByEmail } from "./userRepository";
import jwt from "jsonwebtoken";
import { InvalidCredentialsError } from "./errors";

const SALT_ROUNDS = 10;

export async function register(
  email: string,
  password: string,
): Promise<number> {
  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
  return createUser({ email, password_hash });
}

export async function login(email: string, password: string): Promise<string> {
  const user = findUserByEmail(email);
  const passwordMatches =
    user !== undefined && (await bcrypt.compare(password, user.password_hash));

  if (!user || !passwordMatches) {
    throw new InvalidCredentialsError("invalid email or password");
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }

  return jwt.sign({ sub: user.id }, secret, { expiresIn: "1h" });
}
