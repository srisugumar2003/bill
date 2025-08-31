const AWS = require('aws-sdk');

// Check if AWS credentials are available
const hasAwsCredentials = process.env.AWS_ACCESS_KEY_ID && 
                         process.env.AWS_SECRET_ACCESS_KEY && 
                         process.env.AWS_S3_BUCKET;

let s3 = null;

if (hasAwsCredentials) {
  AWS.config.update({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION,
  });
  s3 = new AWS.S3();
}

// Mock S3 service for development
const mockS3Service = {
  uploadFile: async (file, folder = 'bills') => {
    // In development, we'll store file info in memory or return a mock URL
    const fileName = `${folder}/${Date.now()}-${file.originalname}`;
    
    return {
      url: `https://mock-s3-url.com/${fileName}`,
      key: fileName,
    };
  },

  deleteFile: async (key) => {
    // Mock deletion - just return success
    console.log(`Mock: Deleting file ${key}`);
    return true;
  },

  getSignedUrl: async (key, expires = 3600) => {
    // Return mock signed URL
    return `https://mock-s3-url.com/${key}?expires=${expires}`;
  }
};

// Real S3 service
const realS3Service = {
  uploadFile: async (file, folder = 'bills') => {
    const fileName = `${folder}/${Date.now()}-${file.originalname}`;
    
    const params = {
      Bucket: process.env.AWS_S3_BUCKET,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'private',
    };

    try {
      const result = await s3.upload(params).promise();
      return {
        url: result.Location,
        key: result.Key,
      };
    } catch (error) {
      throw new Error(`File upload failed: ${error.message}`);
    }
  },

  deleteFile: async (key) => {
    const params = {
      Bucket: process.env.AWS_S3_BUCKET,
      Key: key,
    };

    try {
      await s3.deleteObject(params).promise();
      return true;
    } catch (error) {
      throw new Error(`File deletion failed: ${error.message}`);
    }
  },

  getSignedUrl: async (key, expires = 3600) => {
    const params = {
      Bucket: process.env.AWS_S3_BUCKET,
      Key: key,
      Expires: expires,
    };

    try {
      return s3.getSignedUrl('getObject', params);
    } catch (error) {
      throw new Error(`Failed to generate signed URL: ${error.message}`);
    }
  }
};

// Export the appropriate service based on AWS credentials availability
const service = hasAwsCredentials ? realS3Service : mockS3Service;

exports.uploadFile = service.uploadFile;
exports.deleteFile = service.deleteFile;
exports.getSignedUrl = service.getSignedUrl;
