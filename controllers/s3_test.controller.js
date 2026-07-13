import { ListObjectsV2Command } from "@aws-sdk/client-s3";
import s3 from "../config/s3.js";


export const s3Test = async(req,res)=>{
  try{
    const command = new ListObjectsV2Command({
      Bucket: process.env.AWS_BUCKET_NAME,
    });
    const data = await s3.send(command);
     res.status(200).json({
       success: true,
       message: "Connected to S3 successfully",
       objects: data.Contents || [],
     });

  }catch(err){
    console.log(err);
    res.status(500).json({ error: "Failed to list S3 objects" });
  }
}