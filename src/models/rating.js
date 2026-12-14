import mongoose from "@/utils/mongoose-shim";

const ratingSchema = new mongoose.Schema({
  trackId: {
    type: String,
    required: true,
  },
  ratings: [
    {
      user: {
        type: String,
        required: true,
      },
      rating: {
        type: Number,
        required: true,
      },
    },
  ],
});

const Rating = mongoose.models.Rating || mongoose.model("Rating", ratingSchema);

export default Rating;
