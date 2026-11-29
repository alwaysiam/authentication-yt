import UserModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import config from "../config/config.js";

const register = async (req, res) => {
	const { name, email, password } = req.body;

	const isAlreadyExist = await UserModel.findOne({
		$or: [{ name }, { email }],
	});

	if (isAlreadyExist) {
		res.status(409).json({
			message: "Username or Email already exist.",
		});
		return;
	}

	const user = await UserModel.create({
		name,
		email,
		password,
	});

	const token = jwt.sign(
		{
			id: user._id,
		},
		config.JWT_SECERET,
		{
			expiresIn: config.JWT_TIME,
		},
	);

	res.status(201).json({ data: { name, email }, token });
};

const getMe = async (req, res) => {
	const token = req.headers.authorization?.split(" ")[1];

	if (!token) {
		return res.status(401).json({
			message: "Token not found",
		});
	}

	const decoded = jwt.verify(token, config.JWT_SECERET);
	// console.log(decoded);
	const user = await UserModel.findById(decoded.id);

	res.status(200).json({
		user: {
			name: user.name,
			email: user.email,
		},
	});
};

export { register, getMe };
