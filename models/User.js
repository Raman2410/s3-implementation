import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';


const userSchema = new mongoose.Schema({

  name:{
    type:String,
    required:true,
    trim:true,
    minlength:2,
    maxlength:50,
  },
  email:{
    type:String,
    required:true,
    unique:true,
    lowercase:true,
    trim:true,
  },
  password:{
    type:String,
    required:true,
    minlength:6,
    select:false,
  },
  avatar:{
    type:String,
    default:""
  }

},{timestamps:true});

userSchema.pre("save",async function(){
  if(!this.isModified("password")){
    return;
  }
  this.password = await bcrypt.hash(this.password,10);
  
});

userSchema.methods.comparePassword = async function(password){
  return await bcrypt.compare(password,this.password);
}

userSchema.methods.generateAccessToken = function(){
  return jwt.sign({
    id:this._id,
    email:this.email,
  },process.env.JWT_SECRET,{
    expiresIn:process.env.JWT_EXPIRES_IN,
  });
}

const User = mongoose.model('User',userSchema);

export default User;