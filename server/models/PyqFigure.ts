import mongoose, { Document, Schema } from 'mongoose';

export interface IPyqFigure extends Document {
  filename: string;
  contentType: string;
  data: Buffer;
  sizeBytes: number;
  createdAt: Date;
  updatedAt: Date;
}

const pyqFigureSchema = new Schema<IPyqFigure>(
  {
    filename: { type: String, required: true, unique: true, index: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
    sizeBytes: { type: Number, required: true },
  },
  {
    timestamps: true,
  }
);

export const PyqFigure = mongoose.model<IPyqFigure>('PyqFigure', pyqFigureSchema);
