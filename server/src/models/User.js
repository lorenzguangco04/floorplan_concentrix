import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 100
    },
    passwordHash: { type: String, required: true },
    displayName: { type: String, trim: true, maxlength: 100, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
