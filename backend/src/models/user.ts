import mongoose, { Schema } from 'mongoose';

export interface IUser extends mongoose.Document {
  email: string;
  password: string;
  name: string;
  tokens: { token: string }[];
}

const userSchema = new Schema<IUser>({
  email: {
    type: String,
    required: [true, 'Поле "email" обязательно для заполнения'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Поле "password" обязательно для заполнения'],
    minlength: [6, 'Минимальная длина пароля - 6 символов'],
    select: false,
  },
  name: {
    type: String,
    minlength: [2, 'Минимальная длина имени - 2 символа'],
    maxlength: [30, 'Максимальная длина имени - 30 символов'],
    default: 'Ё-мое',
  },
  tokens: {
    type: [{ token: { type: String, required: true } }],
    select: false,
    default: [],
  },
}, {
  versionKey: false,
});

export default mongoose.model<IUser>('User', userSchema);
