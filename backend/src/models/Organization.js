import mongoose from "mongoose";

const organizationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true },
  password: { type: String, required: true, select: false },
  logo: {
    url : String,
    publicId : String
  },
  description: String,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Organization", organizationSchema);
