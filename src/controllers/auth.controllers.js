import config from "../config/config.js";
import UserModel from "../models/User.Model.js";
import jwt, { decode } from "jsonwebtoken";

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

	const accessToken = jwt.sign({ id: user._id }, config.JWT_KEY, {
		expiresIn: "15m",
	});

	const refreshToken = jwt.sign({ id: user._id }, config.JWT_KEY, {
		expiresIn: "7d",
	});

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

export { register, getMe, refreshToken };
