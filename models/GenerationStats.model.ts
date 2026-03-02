import mongoose, { Schema, model, models } from "mongoose";

export interface IGenerationStats {
  date: string; // YYYY-MM-DD
  count: number;
  byType?: Record<string, number>;
  byDepartment?: Record<string, number>;
}

const GenerationStatsSchema = new Schema<IGenerationStats>(
  {
    date: { type: String, required: true, unique: true },
    count: { type: Number, default: 0 },
    byType: { type: Schema.Types.Mixed, default: {} },
    byDepartment: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: false }
);

GenerationStatsSchema.index({ date: -1 });

export default models.GenerationStats ?? model<IGenerationStats>("GenerationStats", GenerationStatsSchema);
