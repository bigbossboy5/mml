// src/models/Anime.ts
import mongoose from 'mongoose';

const AnimeSchema = new mongoose.Schema({
  title: String,
  type: String,
  imageUrl: String,
  rating: Number,
  episodes: Number,
  description : String,
  watchedEpisodes: { type: Number, default: 0 },
  userRating: { type: Number, default: 0 },
  userStatus: {
    type: String,
    enum: ['completed', 'watching', 'watchlist'],
    default: 'watchlist',}
  // Add more fields as needed
});

export default mongoose.models.Anime || mongoose.model("Anime", AnimeSchema);