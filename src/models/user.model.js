import { hash } from "bcrypt";
import { Schema, model } from "mongoose";

const UserSchema = new Schema({
	name: {
		type: String,
		required: [true, "Username is requires"],
		trim: true,
	},
	email: {
		type: String,
		required: [true, "Email is requires"],
		trim: true,
		validate: {
			validator: (email) => {
				return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email);
			},
			message: "Invalid Email",
		},
	},
	password: {
		type: String,
		required: [true, "Password is requires"],
	},
});

UserSchema.pre("save", async function () {
	if (this.isModified("password")) {
		this.password = await hash(this.password, 10);
	}

	return true;
});

UserSchema.pre("findOneAndUpdate", async function () {
	console.log(this.getUpdate());

	if (this.getUpdate().password) {
		this.getUpdate().password = await hash(this.getUpdate().password, 10);
	}

	return true;
});

const UserModel = model("users", UserSchema);

export default UserModel;
