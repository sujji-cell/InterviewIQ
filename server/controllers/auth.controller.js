import crypto from "crypto";
import { promisify } from "util";
import genToken from "../config/token.js";
import { store, toSafeUser, isDbConnected } from "../services/dataStore.service.js";

const scryptAsync = promisify(crypto.scrypt);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };

// Precomputed dummy hash so missing-user login performs comparable work (timing-attack resistance)
const DUMMY_SALT = crypto.randomBytes(16).toString("hex");
const DUMMY_DERIVED = crypto.scryptSync("placeholder-timing-secret", DUMMY_SALT, SCRYPT_KEYLEN, SCRYPT_PARAMS).toString("hex");
const DUMMY_HASH = `scrypt:${DUMMY_SALT}:${DUMMY_DERIVED}`;

const hashPassword = async (password) => {
    const salt = crypto.randomBytes(16).toString("hex");
    const derived = await scryptAsync(password, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS);
    return `scrypt:${salt}:${derived.toString("hex")}`;
};

const verifyPassword = async (password, storedHash) => {
    if (typeof storedHash !== "string" || !storedHash.startsWith("scrypt:")) {
        return false;
    }
    const parts = storedHash.split(":");
    if (parts.length !== 3) return false;
    const [, salt, keyHex] = parts;
    const expectedBuffer = Buffer.from(keyHex, "hex");
    const derivedBuffer = await scryptAsync(password, salt, expectedBuffer.length, SCRYPT_PARAMS);
    if (expectedBuffer.length !== derivedBuffer.length) return false;
    return crypto.timingSafeEqual(expectedBuffer, derivedBuffer);
};

// In-memory sliding-window rate limiter for auth endpoints
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_ATTEMPTS = 25;
const authAttemptsByIp = new Map();

export const authRateLimiter = (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    const history = (authAttemptsByIp.get(ip) || []).filter((ts) => now - ts < AUTH_WINDOW_MS);

    if (history.length >= AUTH_MAX_ATTEMPTS) {
        return res.status(429).json({
            message: "Too many authentication attempts. Please wait a few minutes and try again.",
        });
    }

    history.push(now);
    authAttemptsByIp.set(ip, history);
    next();
};

const buildCookieOptions = (req) => {
    const forwardedProto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
    const isHttps = req.secure || forwardedProto === "https";

    const options = {
        httpOnly: true,
        secure: isHttps,
        sameSite: isHttps ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
    };

    if (isHttps) {
        options.partitioned = true;
    }

    return options;
};

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body ?? {};

        if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) {
            return res.status(400).json({ message: "Please enter your full name (2–80 characters)." });
        }

        if (typeof email !== "string" || email.trim().length > 254 || !EMAIL_REGEX.test(email.trim())) {
            return res.status(400).json({ message: "Please enter a valid email address." });
        }

        if (typeof password !== "string" || password.length < 8 || password.length > 128) {
            return res.status(400).json({ message: "Password must be between 8 and 128 characters." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await store.findUserByEmail(normalizedEmail);
        if (existingUser) {
            return res.status(409).json({ message: "An account with this email already exists. Please sign in instead." });
        }

        const passwordHash = await hashPassword(password);
        const user = await store.createUser({
            name: name.trim(),
            email: normalizedEmail,
            passwordHash,
        });

        const token = await genToken(user._id);
        res.cookie("token", token, buildCookieOptions(req));

        return res.status(201).json({
            user,
            authProvider: isDbConnected() ? "mongodb" : "preview-memory",
        });
    } catch (error) {
        if (error?.code === 11000) {
            return res.status(409).json({ message: "An account with this email already exists. Please sign in instead." });
        }
        console.error("[auth] Registration failed:", error.message);
        return res.status(500).json({ message: "Unable to create account right now. Please try again." });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body ?? {};

        if (
            typeof email !== "string" ||
            !EMAIL_REGEX.test(email.trim()) ||
            typeof password !== "string" ||
            password.length < 1 ||
            password.length > 128
        ) {
            return res.status(400).json({ message: "Please enter a valid email and password." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const userRecord = await store.findUserByEmail(normalizedEmail, { includePassword: true });

        if (!userRecord || !userRecord.passwordHash) {
            await verifyPassword(password, DUMMY_HASH);
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const isValid = await verifyPassword(password, userRecord.passwordHash);
        if (!isValid) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const safeUser = toSafeUser(userRecord);
        const token = await genToken(safeUser._id);
        res.cookie("token", token, buildCookieOptions(req));

        return res.status(200).json({
            user: safeUser,
            authProvider: isDbConnected() ? "mongodb" : "preview-memory",
        });
    } catch (error) {
        console.error("[auth] Login failed:", error.message);
        return res.status(500).json({ message: "Unable to sign in right now. Please try again." });
    }
};

export const getCurrentAuthUser = async (req, res) => {
    try {
        const user = await store.findUserById(req.userId);
        if (!user) {
            return res.status(401).json({ message: "Session expired. Please sign in again." });
        }
        return res.status(200).json({ user });
    } catch (error) {
        console.error("[auth] Session lookup failed:", error.message);
        return res.status(500).json({ message: "Unable to verify session." });
    }
};

export const logout = async (req, res) => {
    try {
        const { maxAge: _unused, ...clearOptions } = buildCookieOptions(req);
        res.clearCookie("token", clearOptions);
        return res.status(200).json({ message: "Logout successful" });
    } catch (error) {
        console.error("[auth] Logout failed:", error.message);
        return res.status(500).json({ message: "Unable to sign out right now." });
    }
};
