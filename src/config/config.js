import dotenv from "dotenv";

dotenv.config();

const config = {
	PORT: process.env.PORT,
	MONGO_URI: process.env.MONGO_URI,
	JWT_KEY: process.env.JWT_KEY,
};

export default config;
