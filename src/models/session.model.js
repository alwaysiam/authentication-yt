import { hash } from "bcrypt";
import { Schema, model } from "mongoose";

const SessionSchema = new Schema(
	{
		user: {
			type: Schema.Types.ObjectId,
			ref: "users",
			required: [true, "User is require."],
		},
		refreshToken: {
			type: String,
			required: [true, "Refresh token hash is required"],
		},
		ip: {
			type: String,
			required: [true, "IP address is required."],
		},
		userAgent: {
			type: String,
			required: [true, "User agent is require."],
		},
		revoked: {
			type: Boolean,
			default: false,
		},
	},
	{
		timestamps: true,
	},
);

SessionSchema.pre("save", async function () {
	if (this.isModified("refreshTokenHash")) {
		this.refreshTokenHash = await hash(this.refreshTokenHash, 10);
	}
});

const sessionModel = model("sessions", SessionSchema);

export default sessionModel;
