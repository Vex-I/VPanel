import User from '../models/user.js';
import ReadToken from '../models/readToken.js';
import { hashPassword, comparePassword } from "../services/hashing.js";
import { generateToken, generateReadKey, hashToken } from "../services/token.js";

export const register = async (req, res) => {
    const { username, password, role } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: "username and password are required" });
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
        return res.status(400).json({ message: "User already exists!" });
    }

    const user = new User({ username, password: await hashPassword(password), role });
    await user.save();

    res.status(201).json({ message: "User registered successfully!" });
};

export const login = async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: "username and password are required" });
    }

    const user = await User.findOne({ username }).select("+password");
    if (!user || !(await comparePassword(password, user.password))) {
        return res.status(400).json({ message: "Invalid username or password" });
    }

    const token = generateToken({ username: user.username, role: user.role });
    res.status(200).json({ message: "Login successful!", token });
};

export const generateReadToken = async (req, res) => {
    const key = generateReadKey();
    await ReadToken.create({ readToken: hashToken(key), issuingUser: req.user.username });
    res.status(200).json({ message: "Token Generated", token: key });
};

export const invalidateReadToken = async (req, res) => {
    const { readToken } = req.body;
    if (!readToken || typeof readToken !== "string") {
        return res.status(400).json({ message: "readToken is required" });
    }

    const deleted = await ReadToken.findOneAndDelete({ readToken: hashToken(readToken) });
    if (!deleted) {
        return res.status(404).json({ message: "Read token not found" });
    }
    res.status(200).json({ message: "Token successfully invalidated." });
};
