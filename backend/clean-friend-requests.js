import mongoose from 'mongoose';
import FriendRequest from './models/FriendRequest.js';
import dotenv from 'dotenv';

dotenv.config();

const cleanFriendRequests = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');
    
    // Delete all existing friend requests to start fresh
    const result = await FriendRequest.deleteMany({});
    console.log('✅ Deleted', result.deletedCount, 'existing friend requests');
    
    console.log('🧹 Database cleaned - ready for fresh testing!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

cleanFriendRequests();
