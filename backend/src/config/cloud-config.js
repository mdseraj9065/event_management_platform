import { v2 as cloudinary } from "cloudinary";
import multer from "multer";
import {mkdirSync} from "fs";
import {randomUUID} from "crypto";
import path from "path";
const localDir=path.resolve("uploads"); mkdirSync(localDir,{recursive:true});
import {CloudinaryStorage} from "multer-storage-cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG and WEBP images are allowed"));
  }
};

const cloudStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "logos",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
  },
});

const uploadLogo = multer({
  storage: process.env.CLOUDINARY_CLOUD_NAME ? cloudStorage : multer.diskStorage({destination:localDir,filename:(req,file,cb)=>cb(null,randomUUID()+({"image/jpeg":".jpg","image/png":".png","image/webp":".webp"}[file.mimetype]))}),
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});




export {cloudinary, uploadLogo};


