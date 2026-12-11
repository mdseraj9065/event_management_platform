import {Router} from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Organization from '../models/Organization.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import {asyncHandler} from '../utils/asyncHandler.js';
const router=Router();
router.post('/login',asyncHandler(async(req,res)=>{

    console.log("data is /////////", req.body);
    console.log("amin final ///////", process.env.ADMIN_EMAIL);
    console.log("amin pass /////////", process.env.ADMIN_PASSWORD_HASH);
 if(!process.env.ADMIN_EMAIL||!process.env.ADMIN_PASSWORD_HASH||req.body.email!==process.env.ADMIN_EMAIL||typeof req.body.password!=='string'||!await bcrypt.compare(req.body.password,process.env.ADMIN_PASSWORD_HASH))return res.status(401).json({message:'Invalid admin credentials'});
 res.json({token:jwt.sign({role:'platform-admin'},process.env.JWT_SECRET,{expiresIn:'2h',audience:'platform-admin'})});
}));
router.use((req,res,next)=>{try{const claims=jwt.verify(req.headers.authorization?.split(' ')[1],process.env.JWT_SECRET,{audience:'platform-admin'});if(claims.role!=='platform-admin')throw Error();next()}catch{return res.status(401).json({message:'Admin login required'})}});
router.get('/',asyncHandler(async(req,res)=>{const [organizations,events,totalRegistrations]=await Promise.all([Organization.find().select('name email isActive'),Event.find().select('name slug status organization').populate('organization','name'),Registration.countDocuments()]);res.json({organizations,events,totalRegistrations})}));
router.patch('/organizations/:id',asyncHandler(async(req,res)=>{if(typeof req.body.isActive!=='boolean')return res.status(400).json({message:'Invalid status'});const org=await Organization.findByIdAndUpdate(req.params.id,{$set:{isActive:req.body.isActive}},{new:true});if(!org)return res.sendStatus(404);res.json({isActive:org.isActive})}));
router.patch('/events/:id/takedown',asyncHandler(async(req,res)=>{const event=await Event.findById(req.params.id);if(!event)return res.sendStatus(404);event.status='cancelled';event.moderated=true;await event.save();res.json({message:'Event taken down'})}));
export default router;
