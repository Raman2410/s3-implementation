import s3Service from "../services/s3.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

const ALLOWED_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

// POST /api/upload/generate-upload-url
export const generateUploadUrl = asyncHandler(async (req, res) => {
  const { filename, contentType } = req.body;
  const userId = req.user._id;

  if (!filename || !contentType) {
    throw new ApiError(400, "filename and contentType are required");
  }
  if (!ALLOWED_CONTENT_TYPES.includes(contentType)) {
    throw new ApiError(400, "Unsupported file type");
  }

  const result = await s3Service.generateUploadUrl(
    userId,
    filename,
    contentType,
  );

  return res
    .status(200)
    .json(new ApiResponse(200, result, "Upload URL generated successfully"));
});

// POST /api/upload/confirm — call this AFTER the S3 PUT succeeds
export const confirmUpload = asyncHandler(async (req, res) => {
  const { key } = req.body;
  const user = req.user;

  if (!key) {
    throw new ApiError(400, "key is required");
  }
  if (!key.startsWith(`users/${user._id}/`)) {
    throw new ApiError(403, "Invalid file key");
  }

  const previousKey = user.avatar;
  user.avatar = key;
  await user.save();

  if (previousKey) {
    await s3Service.deleteFile(previousKey).catch(() => {});
  }

  const avatarUrl = await s3Service.generateDownloadUrl(key);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { avatar: key, avatarUrl },
        "Avatar updated successfully",
      ),
    );
});
