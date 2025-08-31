const AWS = require('aws-sdk');
require('dotenv').config();

// Check if AWS environment variables are set
const requiredAwsVars = [
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'AWS_REGION',
  'AWS_S3_BUCKET'
];

const missingAwsVars = requiredAwsVars.filter(varName => !process.env[varName]);

if (missingAwsVars.length > 0) {
  console.warn('⚠️  Missing AWS environment variables:', missingAwsVars.join(', '));
  console.warn('Please set up your AWS configuration in .env file');
  console.warn('For now, using mock configuration for development...');
  
  // Mock AWS configuration for development
  const s3 = {
    upload: async (params) => {
      console.log('Mock S3 upload:', params.Key);
      return Promise.resolve({
        Location: `https://mock-s3.amazonaws.com/${params.Key}`,
        Key: params.Key,
        Bucket: params.Bucket
      });
    },
    deleteObject: async (params) => {
      console.log('Mock S3 delete:', params.Key);
      return Promise.resolve({});
    },
    getSignedUrl: async (operation, params) => {
      console.log('Mock S3 signed URL:', operation, params.Key);
      return Promise.resolve(`https://mock-s3.amazonaws.com/${params.Key}?mock-signed-url`);
    }
  };

  const bucketName = process.env.AWS_S3_BUCKET || 'mock-billbox-bucket';

  // Upload file to S3 (mock)
  const uploadToS3 = async (file, folder = 'bills') => {
    const key = `${folder}/${Date.now()}-${file.originalname}`;
    console.log('Mock uploading to S3:', key);
    
    return {
      url: `https://mock-s3.amazonaws.com/${key}`,
      key: key,
      bucket: bucketName
    };
  };

  // Delete file from S3 (mock)
  const deleteFromS3 = async (key) => {
    console.log('Mock deleting from S3:', key);
    return true;
  };

  // Get signed URL for file access (mock)
  const getSignedUrl = async (key, expiresIn = 3600) => {
    console.log('Mock generating signed URL for:', key);
    return `https://mock-s3.amazonaws.com/${key}?mock-signed-url&expires=${expiresIn}`;
  };

  module.exports = {
    s3,
    uploadToS3,
    deleteFromS3,
    getSignedUrl,
    bucketName
  };
} else {
  // Configure AWS with actual credentials
  AWS.config.update({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION
  });

  // Initialize S3
  const s3 = new AWS.S3();

  // S3 bucket configuration
  const bucketName = process.env.AWS_S3_BUCKET;

  // Upload file to S3
  const uploadToS3 = async (file, folder = 'bills') => {
    const params = {
      Bucket: bucketName,
      Key: `${folder}/${Date.now()}-${file.originalname}`,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'private'
    };

    try {
      const result = await s3.upload(params).promise();
      return {
        url: result.Location,
        key: result.Key,
        bucket: result.Bucket
      };
    } catch (error) {
      throw new Error(`S3 upload failed: ${error.message}`);
    }
  };

  // Delete file from S3
  const deleteFromS3 = async (key) => {
    const params = {
      Bucket: bucketName,
      Key: key
    };

    try {
      await s3.deleteObject(params).promise();
      return true;
    } catch (error) {
      throw new Error(`S3 delete failed: ${error.message}`);
    }
  };

  // Get signed URL for file access
  const getSignedUrl = async (key, expiresIn = 3600) => {
    const params = {
      Bucket: bucketName,
      Key: key,
      Expires: expiresIn
    };

    try {
      return await s3.getSignedUrlPromise('getObject', params);
    } catch (error) {
      throw new Error(`Signed URL generation failed: ${error.message}`);
    }
  };

  module.exports = {
    s3,
    uploadToS3,
    deleteFromS3,
    getSignedUrl,
    bucketName
  };
}
