import mongoose, { Schema } from 'mongoose';

export interface IImage {
  fileName: string;
  originalName: string;
}

export interface IProduct extends mongoose.Document {
  title: string;
  image: IImage;
  category: string;
  description?: string;
  price: number | null;
}

const imageSchema = new Schema<IImage>({
  fileName: {
    type: String,
    required: [true, 'Поле "fileName" обязательно для заполнения'],
  },
  originalName: {
    type: String,
    required: [true, 'Поле "originalName" обязательно для заполнения'],
  },
});

const productSchema = new Schema<IProduct>({
  title: {
    type: String,
    required: [true, 'Поле "title" должно быть заполнено'],
    unique: true,
    minlength: [2, 'Минимальная длина поля "title" - 2'],
    maxlength: [30, 'Максимальная длина поля "title" - 30'],
  },
  image: {
    type: imageSchema,
    required: [true, 'Поле "image" обязательно для заполнения'],
  },
  category: {
    type: String,
    required: [true, 'Поле "category" обязательно для заполнения'],
    enum: {
      values: ['софт-скил', 'хард-скил', 'кнопка', 'дополнительное', 'другое'],
      message: 'Недопустимая категория',
    },
  },
  description: {
    type: String,
    maxlength: [1000, 'Максимальная длина описания - 1000 символов'],
  },
  price: {
    type: Number,
    default: null,
    min: [0, 'Цена не может быть отрицательной'],
  },
}, {
  versionKey: false,
});

export default mongoose.model<IProduct>('product', productSchema);