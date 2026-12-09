import { store } from "../services/dataStore.service.js";

export const getCurrentUser = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await store.findUserById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ user });
    } catch (error) {
        return res.status(500).json({ message: `Internal server error: ${error.message}` });
    }
};

export const updateTargetRole = async (req, res) => {
    try {
        const { targetRole } = req.body ?? {};
        if (typeof targetRole !== "string" || !targetRole.trim() || targetRole.trim().length > 80) {
            return res.status(400).json({ message: "A valid target role (1-80 characters) is required." });
        }
        const updated = await store.updateUserTargetRole(req.userId, targetRole.trim());
        return res.status(200).json({ user: updated });
    } catch (error) {
        return res.status(500).json({ message: `Failed to update target role: ${error.message}` });
    }
};

const VALID_THEMES = new Set(["light", "dark", "system"]);

export const updateThemePreference = async (req, res) => {
    try {
        const { theme } = req.body ?? {};
        if (typeof theme !== "string" || !VALID_THEMES.has(theme)) {
            return res.status(400).json({ message: "Theme must be light, dark, or system." });
        }
        const updated = await store.updateUserThemePreference(req.userId, theme);
        if (!updated) {
            return res.status(404).json({ message: "User not found." });
        }
        return res.status(200).json({ user: updated, themePreference: updated.themePreference });
    } catch (error) {
        return res.status(500).json({ message: `Failed to update theme preference: ${error.message}` });
    }
};