const imageUrl = file => !file ? "" : /^https?:/.test(file.path) ? file.path : `${process.env.PUBLIC_API_URL || "http://localhost:5001"}/uploads/${file.filename}`;
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Organization from "../models/Organization.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ValidationError } from "../utils/errorHandler.util.js";

// const makeToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const makeToken = (id) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

export const register = asyncHandler(async (req, res) => {
  const { name, phone, password, description} = req.body;
  const email=typeof req.body.email==="string"?req.body.email.trim().toLowerCase():"";

  if(!req.file){
    throw new ValidationError("Missing logo to upload");
  }

  
  if (!name || !email || !phone || !password) 
    return res.status(400).json({ message: "Name, email, phone and password are required" });

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[+\d ()-]{7,20}$/.test(phone)) return res.status(400).json({message:"Invalid email or phone"});
  if (typeof password!=="string" || password.length < 8) 
    return res.status(400).json({ message: "Password must contain at least 8 characters" });

  if (await Organization.findOne({ email })) 
    return res.status(409).json({ message: "Email already registered" });

  const url = imageUrl(req.file);
  const publicId = req.file.filename;
  const hashPass = await bcrypt.hash(password, 12);

  const organization = await Organization.create({
    name, 
    email, 
    phone, 
    description, 
    logo : {
      url,
      publicId
    },
    password: hashPass
  });


  res.status(201).json({ token: makeToken(organization.id), organization: { id: organization.id, name, email } });
});

export const login = asyncHandler(async (req, res) => {

  const { password } = req.body;
  const email=typeof req.body.email==="string"?req.body.email.trim().toLowerCase():"";
  const organization = await Organization.findOne({ email }).select("+password");

  if (!organization || !(await bcrypt.compare(typeof password === "string" ? password : "", organization.password)))
    return res.status(401).json({ message: "Invalid email or password" });

  if (!organization.isActive) return res.status(403).json({ message: "Organization account is deactivated" });

  res.json({ token: makeToken(organization.id), organization: { id: organization.id, name: organization.name, email: organization.email } });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ id: req.organization.id, name: req.organization.name, email: req.organization.email, phone: req.organization.phone, logo: req.organization.logo });
});
