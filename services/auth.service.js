import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
class AuthService {
   async register(name,email,password){
    const existingUser = await User.findOne({email});
    if(existingUser){
      throw new ApiError(400,"User already exists");
    }
    const user = await User.create({name,email,password});

    return user;
   }


   async login(email,password){
    const user = await User.findOne({email}).select("+password");
    if(!user){
      throw new ApiError(400,"Invalid email or password");
    }
    const isMatch = await user.comparePassword(password);
    if(!isMatch){
      throw new ApiError(400,"Invalid email or password");
    }
    const accessToken = user.generateAccessToken();
    return {user,accessToken};
   }
}



export default new AuthService();