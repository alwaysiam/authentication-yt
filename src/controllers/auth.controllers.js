import config from "../config/config.js";
import UserModel from "../models/User.Model.js";
import jwt from "jsonwebtoken";
import sessionModel from "../models/session.model.js";
import { hash } from "bcrypt";
import crypto from "crypto";

async function register(req, res) {
	const { name, email, password } = req.body;

	const isAlreadyExist = await UserModel.findOne({
		$or: [{ name }, { email }],
	});

	if (isAlreadyExist) {
		return res.status(409).json({
			message: "Name or Email already exists.",
		});
	}

	const user = await UserModel.create({
		name,
		email,
		password,
	});

	const refreshToken = jwt.sign({ id: user._id }, config.JWT_KEY, {
		expiresIn: "7d",
	});

	const session = await sessionModel.create({
		user: user._id,
		refreshToken,
		ip: req.ip,
		userAgent: req.headers["user-agent"],
	});

	const accessToken = jwt.sign(
		{ id: user._id, sessionId: session._id },
		config.JWT_KEY,
		{
			expiresIn: "15m",
		},
	);

	res.cookie("refreshToken", refreshToken, {
		httpOnly: true,
		secure: true,
		sameSite: "strict",
		maxAge: 7 * 24 * 60 * 60 * 1000,
	});

	return res.status(201).json({
		user: { name, email },
		accessToken,
	});
}

async function getMe(req, res) {
	const token = req.headers.authorization?.split(" ")[1];

	if (!token) {
		return res.status(400).json({
			message: "token not found",
		});
	}

	const decoded = jwt.verify(token, config.JWT_KEY);

	if (!decoded) {
		return res.status(400).json({
			message: "Invalid token",
		});
	}

	const user = await UserModel.findById(decoded.id).select("-password");

	return res.status(200).json({
		user,
	});
}

async function refreshToken(req, res) {
	const refreshToken = req.cookies?.refreshToken;

	console.log(refreshToken);

	if (!refreshToken) {
		return res.status(401).json({
			message: "Refresh token not found.",
		});
	}

	const decoded = jwt.verify(refreshToken, config.JWT_KEY);

	const session = await sessionModel.findOne({
		refreshToken,
		revoked: false,
	});

	if (!session) {
		return res.status(401).json({
			message: "Invalid refresh token",
		});
	}

	const accessToken = jwt.sign(
		{
			id: decoded.id,
		},
		config.JWT_KEY,
		{
			expiresIn: "15m",
		},
	);

	const newRefreshToken = jwt.sign(
		{
			id: decoded.id,
		},
		config.JWT_KEY,
		{
			expiresIn: "7d",
		},
	);

	const newRefreshTokenHash = crypto
		.createHash("sha256")
		.update(newRefreshToken)
		.digest("hex");

	session.refreshToken = newRefreshTokenHash;
	await session.save();

	res.cookie("refreshToken", newRefreshToken, {
		httpOnly: true,
		secure: true,
		sameSite: "strict",
		maxAge: 7 * 24 * 60 * 60 * 1000,
	});

	return res.status(200).json({
		accessToken,
	});
}

async function logout(req, res) {
	const refreshToken = req.cookies.refreshToken;

	if (!refreshToken) {
		return res.status(400).json({
			message: "Refresh token not found.",
		});
	}

	// const refreshToken = await hash(refreshTokenGet, 10);

	const session = await sessionModel.findOne({
		refreshToken,
		revoked: false,
	});

	if (!session) {
		return res.status(400).json({
			message: "Invalid refresh token",
		});
	}

	session.revoked = true;
	await session.save();

	res.clearCookie("refreshToken");

	res.status(200).json({
		message: "Logged out successfully",
	});
}

export { register, getMe, refreshToken, logout };
