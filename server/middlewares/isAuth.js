import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/token.js";

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const isSameOriginRequest = (req) => {
    const requestedWith = req.headers["x-requested-with"];
    if (requestedWith === "XMLHttpRequest") {
        return true;
    }

    const origin = req.headers.origin;
    if (!origin) {
        // Non-browser API clients or same-origin requests without Origin header
        return true;
    }

    const expectedHost = String(req.headers["x-forwarded-host"] || req.headers.host || "")
        .split(",")[0]
        .trim()
        .toLowerCase();

    try {
        const originHost = new URL(origin).host.toLowerCase();
        return Boolean(expectedHost) && originHost === expectedHost;
    } catch {
        return false;
    }
};

const isAuth = async (req, res, next) => {
    try {
        const token = req.cookies?.token;
        if (!token) {
            return res.status(401).json({ message: "Unauthorized: No token provided" });
        }

        if (STATE_CHANGING_METHODS.has(req.method) && !isSameOriginRequest(req)) {
            return res.status(403).json({ message: "Forbidden: Cross-origin state-changing request rejected" });
        }

        const verifyToken = jwt.verify(token, getJwtSecret());
        if (!verifyToken?.userId) {
            return res.status(401).json({ message: "Unauthorized: Invalid token" });
        }

        req.userId = String(verifyToken.userId);
        next();
    } catch {
        return res.status(401).json({ message: "Unauthorized: Invalid or expired session" });
    }
};

export default isAuth;