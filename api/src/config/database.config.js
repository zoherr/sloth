import mongoose from 'mongoose';
import ENV from './env.config.js';


export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(ENV.MONGO_URI).then(() => {
      console.log('MongoDB connected successfully');
    });

  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};
