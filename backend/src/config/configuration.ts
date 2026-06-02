export default () => ({
  app: {
    name: process.env.APP_NAME || 'CreatorHub',
    port: parseInt(process.env.PORT || '3000', 10),
    env: process.env.NODE_ENV || 'development',
  },
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/creatorhub',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-me',
    expiration: process.env.JWT_EXPIRATION || '7d',
  },
  otp: {
    provider: process.env.OTP_PROVIDER || 'console',
    apiKey: process.env.OTP_API_KEY || '',
    senderId: process.env.OTP_SENDER_ID || 'KOLABX',
    expiry: 300,
  },
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
  },
  instagram: {
    clientId: process.env.INSTAGRAM_CLIENT_ID || '',
    clientSecret: process.env.INSTAGRAM_CLIENT_SECRET || '',
    redirectUri: process.env.INSTAGRAM_REDIRECT_URI || '',
  },
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID || '',
  },
  upload: {
    dir: process.env.UPLOAD_DIR || './uploads',
    maxSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10),
  },
});
