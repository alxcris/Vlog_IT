import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
    const auth = req.headers.authorization;
    if (!auth) {
        return res.status(401).json({ message: "Not Logged!" });
    }

    const token = auth.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (e) {
        return res.status(403).json({ message: "Token invalid or expired!" });
    }
};