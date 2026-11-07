import User from "../models/user.model.js";
import genToken from "../config/token.js";

export const googleAuth = async (req, res) => {
    try {
        const { name, email } = req.body ?? {};
        if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !email.trim()) {
            return res.status(400).json({ message: "A valid name and email are required" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        let user = await User.findOne({ email: normalizedEmail });
        if(!user){
             user = await User.create({ name: name.trim(), email: normalizedEmail });
             console.info(`[auth] Created MongoDB user ${user._id}`);
        }

        let token = await genToken(user._id);
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge : 7 * 24 * 60 * 60 * 1000
        }
        )
         return res.status(200).json(user);

        } catch (error) {
         console.error("[auth] Google authentication failed:", error);
         return res.status(500).json({ message: `Google Auth error ${error}` });
    }
}

export const logout = async (req, res) => {
    try {
        await res.clearCookie("token");
        return res.status(200).json({ message: "Logout successful" });
    } catch (error) {
        return res.status(500).json({ message: `Logout error ${error}` });
    }
}
