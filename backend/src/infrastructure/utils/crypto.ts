import crypto from "node:crypto";

export const generateOpaqueToken = (bytes = 48) => crypto.randomBytes(bytes).toString("base64url");

export const hashToken = (value: string) => crypto.createHash("sha256").update(value).digest("hex");
