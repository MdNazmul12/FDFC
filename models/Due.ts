import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDue extends Document {
  title: string;
  amount: number;
  dueDate: Date;
  category: string;
  status: 'pending' | 'paid' | 'overdue';
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DueSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    category: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'paid', 'overdue'],
      default: 'pending',
    },
    description: { type: String },
  },
  { timestamps: true }
);

const Due: Model<IDue> = mongoose.models.Due || mongoose.model<IDue>('Due', DueSchema);

export default Due;
