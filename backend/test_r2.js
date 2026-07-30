require('dotenv').config();
const { S3Client, ListObjectsV2Command } = require('@aws-sdk/client-s3');

const s3Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY,
    secretAccessKey: process.env.R2_SECRET_KEY,
  },
});

async function testR2() {
  try {
    console.log("Testing R2 connection...");
    console.log("Bucket:", process.env.R2_BUCKET);
    
    const command = new ListObjectsV2Command({
      Bucket: process.env.R2_BUCKET,
      MaxKeys: 10,
    });
    
    const response = await s3Client.send(command);
    console.log("Connection successful!");
    console.log("Found objects:", response.Contents?.length || 0);
    
    if (response.Contents) {
      response.Contents.forEach(obj => {
        console.log(`- ${obj.Key} (${obj.Size} bytes)`);
      });
    }
  } catch (error) {
    console.error("R2 Connection failed:", error);
  }
}

testR2();
