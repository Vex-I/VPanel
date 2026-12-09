import User from '../models/user.js';
import { hashPassword } from '../services/hashing.js';

export const getProfile = async (req, res) => {
    res.status(200).json(req.user);
};

export const getUsers = async (req, res) => {
    // password is excluded by the schema (select: false).
    const users = await User.find({});
    res.status(200).json(users);
};

export const editUser = async (req, res) => {
    const { username } = req.query;
    if (!username) {
        return res.status(400).json({ message: "No username specified." });
    }

    const { newUsername, password, role } = req.body;
    const updates = {};
    if (newUsername !== undefined) updates.username = newUsername;
    if (password !== undefined) updates.password = await hashPassword(password);
    if (role !== undefined) updates.role = role;

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: "Nothing to update. Accepted fields: newUsername, password, role." });
    }

    const user = await User.findOneAndUpdate(
        { username },
        { $set: updates },
        { new: true, runValidators: true }
    );

    if (!user) {
        return res.status(404).json({ message: "No user found with the given username", username });
    }
    res.status(200).json({ message: "User edited successfully", user });
};

export const deleteUser = async (req, res) => {
    const { username } = req.query;
    if (!username) {
        return res.status(400).json({ message: "No username specified." });
    }
    const user = await User.findOneAndDelete({ username });
    if (!user) {
        return res.status(404).json({ message: "User does not exist." });
    }
    res.status(200).json({ message: "User deleted successfully" });
};
