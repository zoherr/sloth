const ENV = {
  PORT: process.env.PORT || 8000,
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/sloths',
  JWT_SECRET: process.env.JWT_SECRET || 'askdlnMKNJNmanasdncd',
  REDIS_HOST: process.env.REDIS_HOST || 'localhost',
  REDIS_PORT: process.env.REDIS_PORT || 6379,
};

export default ENV;