import mongoose from "mongoose";

export const ROLES = ["admin", "manage", "edit"];

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    role: { type: [{ type: String, enum: ROLES }], default: [] },
});

const User = mongoose.model('User', userSchema);

export default User;
