import {
    registerService,
    loginService,
} from "../services/auth.service.js";

export const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            const err = new Error("Name, email and password are required");
            err.status = 400;
            return next(err);
        }

        const { user, token } = await registerService(
            name,
            email,
            password
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.status(201).json({
            success: true,
            user,
        });
    } catch (error) {
        if (!error.status) error.status = 400;
        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            const err = new Error("Email and password are required");
            err.status = 400;
            return next(err);
        }

        const { user, token } = await loginService(
            email,
            password
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.status(200).json({
            success: true,
            user,
        });
    } catch (error) {
        if (!error.status) error.status = 400;
        next(error);
    }
};

export const me = async (req, res, next) => {
    try {
        if (!req.user) {
            const err = new Error("Unauthorized");
            err.status = 401;
            return next(err);
        }

        res.status(200).json({
            success: true,
            user: req.user,
        });
    } catch (error) {
        next(error);
    }
};

export const logout = async (req, res, next) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
        });

        res.status(200).json({
            success: true,
            message: "Logged out successfully",
        });
    } catch (error) {
        next(error);
    }
};