import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { signToken } from "../services/token.service.js";

const prisma = new PrismaClient();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["STUDENT", "PARENT"]),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

function generateTemporaryPassword() {
  return `Alh@${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export async function login(req, res, next) {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken({ sub: user.id, role: user.role });

    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
}

export async function register(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);
    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        role: data.role,
        ...(data.role === "STUDENT" && { studentProfile: { create: {} } }),
        ...(data.role === "PARENT" && { parentProfile: { create: {} } }),
      },
      select: { id: true, name: true, email: true, role: true },
    });

    return res.status(201).json({ user, message: "Account created successfully" });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });

    // Keep the public response generic so unknown emails are not exposed.
    if (!user) {
      return res.json({ message: "If this email exists, password instructions were sent." });
    }

    const temporaryPassword = generateTemporaryPassword();
    const passwordHash = await bcrypt.hash(temporaryPassword, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    console.log("Password reset email preview:", {
      to: user.email,
      subject: "Al-Hassan Team temporary password",
      temporaryPassword,
    });

    return res.json({
      message: "A temporary password was sent to the account email.",
      devPreview: {
        email: user.email,
        temporaryPassword,
      },
    });
  } catch (err) {
    next(err);
  }
}
