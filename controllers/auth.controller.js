import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import authService from "../services/auth.service.js";
import s3Service from "../services/s3.service.js";
import ApiError from "../utils/ApiError.js";

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }
  const user = await authService.register(name, email, password);
  const response = { id: user._id, name: user.name, email: user.email };
  return res
    .status(201)
    .json({ message: "User registered successfully", data: response });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }
  const { user, accessToken } = await authService.login(email, password);
  const avatarUrl = await s3Service.generateDownloadUrl(user.avatar);
  const response = {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: avatarUrl,
  };
  return res
    .status(200)
    .cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .json(new ApiResponse(200, response, "login successful"));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const avatarUrl = await s3Service.generateDownloadUrl(req.user.avatar);
  const response = {
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    avatar: avatarUrl,
  };
  return res
    .status(200)
    .json(new ApiResponse(200, response, "Current user fetched successfully"));
});
