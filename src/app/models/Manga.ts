// src/models/Anime.ts

import mongoose from 'mongoose';

const MangaSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, required: true },
  imageUrl: { type: String },
  chapters: { type: Number },
  rating: { type: Number },         // <-- Keep this
  description: { type: String },     // <-- Keep this
  readedchapters: { type: Number, default: 0 }, // <-- Fix from watchedEpisodes to readedchapters
  userRating: { type: Number, default: 0 },
  userStatus: {
    type: String,
    enum: ['completed', 'reading', 'readlist'],
    default: 'readlist',
  },
});

export default mongoose.models.Manga || mongoose.model("Manga", MangaSchema);

