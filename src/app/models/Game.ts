import mongoose from 'mongoose';

const GameSchema = new mongoose.Schema({
  name: String,
  imageUrl: String,
  rating: Number,
  playedHours: { type: Number, default: 0 },  // Corrected key
  userRating: { type: Number, default: 0 },
  userStatus: {
    type: String,
    enum: ['completed', 'playing', 'planned', 'dropped'],
    default: 'planned',
  },

  genres: {
    type: [String],
    default: [],
  },
});

export default mongoose.models.Game || mongoose.model("Game", GameSchema);
