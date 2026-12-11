import {randomUUID} from 'crypto';
import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Organization from '../models/Organization.js';
import Registration from '../models/Registration.js';
import {asyncHandler} from '../utils/asyncHandler.js';
import {sendRegistrationEmail} from '../utils/mailer.js';
import {validateAnswers} from '../utils/validateAnswers.js';
const fail=(message,status=400)=>{throw Object.assign(new Error(message),{status})};
export const registerParticipant=asyncHandler(async(req,res)=>{
 const session=await mongoose.startSession();let result,email;
 try{await session.withTransaction(async()=>{
 const event=await Event.findOne({slug:req.params.slug,status:'published',moderated:{$ne:true}}).session(session);
 if(!event||!await Organization.exists({_id:event.organization,isActive:true}).session(session))fail('Event unavailable',404);
 const now=new Date();if((event.registrationStart&&now<event.registrationStart)||(event.registrationEnd&&now>event.registrationEnd))fail('Registration is not open');
 const ticket=event.tickets.id(req.body.ticketId);if(!ticket)fail('Select a valid ticket');
 const total=event.tickets.reduce((n,t)=>n+t.registered,0);if(ticket.registered>=ticket.quantity||(event.maxRegistrations!=null&&total>=event.maxRegistrations))fail('No seats remaining',409);
 let answers;try{answers=validateAnswers(event.formFields,req.body.answers)}catch(e){fail(e.message)}
 const registrationId=`EVT-${randomUUID().toUpperCase()}`;
 await Registration.create([{event:event.id,organization:event.organization,ticket:ticket._id,registrationId,participant:answers}],{session});
 ticket.registered++;await event.save({session});email=answers[event.formFields.find(f=>f.type==='email'&&answers[f.name])?.name];result={message:'Registration successful',registrationId,eventName:event.name,ticketName:ticket.name};
 });}finally{await session.endSession()}
 let emailSent=false;if(email&&process.env.SMTP_HOST&&process.env.SMTP_USER){try{await sendRegistrationEmail(email,result.eventName,result.registrationId);emailSent=true}catch(e){console.error('Confirmation email failed')}}
 res.status(201).json({...result,emailSent});
});
