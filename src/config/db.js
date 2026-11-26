import mongoose from "mongoose";
import config from "./config.js";

const connectDB = async () => {
	try {
		await mongoose.connect(config.MONGO_URI);
		console.log("Connect to DB");
	} catch (error) {
		console.log("Not Connect DB");
		process.exit(1);
	}
};

export default connectDB;
