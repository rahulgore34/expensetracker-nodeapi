const jwt = require("jsonwebtoken");
const {
    verifyAccessToken
} = require("../utils/jwt.service");
module.exports = (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader ||
            !authHeader.startsWith("Bearer ")) {

            return res.status(401).json({
                message: "Unauthorized"
            });

        }

        const token = authHeader.split(" ")[1];

       const decoded = verifyAccessToken(token);
        req.user = decoded;

        next();

    } catch (error) {

        res.status(401).json({
            message: "Invalid token"
        });

    }

};