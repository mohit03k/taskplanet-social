import mongoose from 'mongoose';

// 1. Define the schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  hashedpassword: { type: String, required: true }
}, { timestamps: true });

// 2. Compile and export the model
const User = mongoose.model('User', userSchema);

export default User;
