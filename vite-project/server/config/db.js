import mongoose from 'mongoose';

mongoose.set('bufferCommands', false);

export const isDBConnected = () => mongoose.connection.readyState === 1;

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn('[AI Studio] MONGO_URI not set — running with in-memory fallback data');
    return false;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      tls: true,
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.warn(`[AI Studio] MongoDB not connected (${error.message}) — running with in-memory fallback data`);
    return false;
  }
};

export default connectDB;