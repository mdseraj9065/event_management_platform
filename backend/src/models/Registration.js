import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, index: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  ticket: { type: mongoose.Schema.Types.ObjectId, required: true },
  registrationId: { type: String, unique: true, required: true },
  participant: { type: Map, of: mongoose.Schema.Types.Mixed, required: true }
}, { timestamps: true });

export default mongoose.model("Registration", registrationSchema);
