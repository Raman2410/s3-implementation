import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from "uuid";

import s3 from "../config/s3.js";

class S3Service {
  // Step A: generate a temporary URL the browser can PUT the file to
  async generateUploadUrl(userId, fileName, contentType) {
    const extension = fileName.split(".").pop();
    const uniqueFileName = `${uuidv4()}.${extension}`;
    const key = `users/${userId}/${uniqueFileName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });

    return { uploadUrl, key };
  }

  // Step B: generate a temporary URL to VIEW a private file
  async generateDownloadUrl(key) {
    if (!key) return null;
    const command = new GetObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
    });
    return await getSignedUrl(s3, command, { expiresIn: 3600 });
  }

  // Step C: delete an old file from S3
  async deleteFile(key) {
    if (!key) return;
    const command = new DeleteObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
    });
    return await s3.send(command);
  }
}

export default new S3Service();
