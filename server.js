import app from "./src/app.js";
import connectDB from "./src/config/db.js";

connectDB();

app.listen(process.env.PORT, () => {
	console.log("Server is running on PORT", process.env.PORT);
});
