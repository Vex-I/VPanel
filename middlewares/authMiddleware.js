import { verifyToken, hashToken } from "../services/token.js";
import ReadToken from "../models/readToken.js";

// Accepts "Bearer <token>" (or any "<scheme> <token>", as before).
const getAuthToken = (req) => req.headers["authorization"]?.split(" ")[1] || null;

const decodeUser = (token) => {
    const { username, role } = verifyToken(token);
    return { username, role: Array.isArray(role) ? role : [] };
};

// Requires a valid JWT; sets req.user.
export const authenticateAdminToken = (req, res, next) => {
    const token = getAuthToken(req);
    if (!token) return res.status(401).json({ message: "No token provided" });

    try {
        req.user = decodeUser(token);
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
    next();
};

// Accepts either a long-lived read token or a valid JWT.
export const determineAccess = async (req, res, next) => {
    const token = getAuthToken(req);
    if (!token) return res.status(401).json({ message: "No token provided" });

    const readToken = await ReadToken.findOne({ readToken: hashToken(token) });
    if (readToken) return next();

    try {
        req.user = decodeUser(token);
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
    next();
};

// Must run after authenticateAdminToken.
export const requireRole = (role) => (req, res, next) => {
    if (!req.user?.role.includes(role)) {
        return res.status(403).json({ message: `User has no ${role} access` });
    }
    next();
};

export const verifyAdminAccess = requireRole("admin");
export const verifyManageAccess = requireRole("manage");
export const verifyEditAccess = requireRole("edit");
