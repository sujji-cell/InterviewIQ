import crypto from "crypto";
import jwt from "jsonwebtoken";

const ephemeralFallbackSecret = crypto.randomBytes(32).toString("hex");

export const getJwtSecret = () => {
    return process.env.JWT_SECRET || ephemeralFallbackSecret;
};

const genToken = async (userId) => {
    return jwt.sign({ userId }, getJwtSecret(), { expiresIn: "7d" });
};

export default genToken;
