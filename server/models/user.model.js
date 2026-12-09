import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 80,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254,
        },
        passwordHash: {
            type: String,
            required: true,
            select: false,
        },
        credits: {
            type: Number,
            default: 100,
        },
        targetRole: {
            type: String,
            default: "",
        },
        themePreference: {
            type: String,
            enum: ["light", "dark", "system"],
            default: "system",
        },
    },
    { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;