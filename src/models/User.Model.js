import { hash } from "bcrypt";
import { Schema, model } from "mongoose";

const UserSchema = new Schema({
	name: {
		type: String,
		required: [true, "Name is require."],
		trim: true,
	},
	email: {
		type: String,
		required: [true, "Email is require."],
		trim: true,
		validate: {
			validator: (email) => {
				return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
			},
			message: "Invalid Email",
		},
	},
	password: {
		type: String,
		required: [true, "Password is require."],
	},
});

UserSchema.pre("save", async function () {
	if (this.isModified("password")) {
		this.password = await hash(this.password, 10);
	}

	return true;
});

UserSchema.pre("findOneAndUpdate", async function () {
	if (this.getUpdate().password) {
		this.getUpdate().password = await this.getUpdate().password;
	}

	return true;
});

const UserModel = model("Users", UserSchema);

export default UserModel;
