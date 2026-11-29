import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        username: { type: String, required: true, unique: true, trim: true },
        password: { type: String, required: true }, // hash bcrypt, jamais en clair
        role: { type: String, enum: ['user', 'admin'], default: 'user' }
    },
    {
        versionKey: false,
        toJSON: {
            virtuals: true,
            transform: (_doc, ret) => { delete ret._id; delete ret.password; return ret; }
        }
    }
);

export default mongoose.model('User', userSchema);
