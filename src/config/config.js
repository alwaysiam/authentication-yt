import dotenv from "dotenv";

dotenv.config();

if (!process.env.MONGO_URI) {
	throw new Error("MONGO_URI is not define in environment variables.");
}

if (!process.env.PORT) {
	throw new Error("PORT is not define in environment variables.");
}

if (!process.env.JWT_SECERET) {
	throw new Error("JWT_SECERET is not define in environment variables.");
}

const config = {
	PORT: process.env.PORT,
	MONGO_URI: process.env.MONGO_URI,
	JWT_SECERET: process.env.JWT_SECERET,
	JWT_TIME: process.env.JWT_TIME,
};

export default config;
