import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // plaintext for dev; hash in prod
});

export default mongoose.model("User", userSchema);
