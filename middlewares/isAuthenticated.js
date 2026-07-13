import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const isAuthenticated = asyncHandler(async(req,res,next)=>{
  const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ","");
  if(!token){
    throw new ApiError(401,"Unauthorized request");
  }

  const decoded = jwt.verify(token,process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  if(!user){
    throw new ApiError(401,"Invalid access token");
  }
  req.user = user;
  next();
});

export default isAuthenticated;