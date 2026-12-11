import { sendResponse } from "./response.util.js";

export class NotFoundError extends Error {
  status;
  name;
  constructor(message = "Resorce not found", status = 404) {
    super(message);
    this.status = status;
    this.name = "NotFoundError";
  }
}

export class ValidationError extends Error {
  status;
  name;

  constructor(message = "Invalid request", status = 400) {
    super(message);
    this.status = status;
    this.name = "ValidationError";
  }
}

export class AuthenticationError extends Error {
  status;
  name;

  constructor(
    message = "You are not authenticated to process this request",
    status = 401,
  ) {
    super(message);
    this.status = status;
    this.name = "AuthorizationError";
  }
}

export class AuthorizationError extends Error {
  status;
  name;

  constructor(
    message = "You are not authorized to process this request",
    status = 403,
  ) {
    super(message);
    this.status = status;
    this.name = "AuthorizationError";
  }
}

export const errorHandler=(err,req,res,next)=>{
  console.error("Backend error:", err.stack || err.message);
 if(res.headersSent)return next(err);
 const status=err.status || (err.code===11000?409:err.name==="VersionError"?409:["ValidationError","CastError","MulterError"].includes(err.name)?400:500);
 if(status>=500)console.error(err.message);
 res.status(status).json({message:status===500?"Internal server error":err.name==="VersionError"?"Event changed; reload and retry":err.message});
};
