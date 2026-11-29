import mongoose from 'mongoose';

export async function connectDB(uri = process.env.MONGO_URI ?? 'mongodb://localhost:27017/biblio') {
    await mongoose.connect(uri);
    console.log('MongoDB connecté :', mongoose.connection.name);
}

export default mongoose;
