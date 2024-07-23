const mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  restaurantReview = new Schema(
    {
        restaurantId: {
        type: ObjectId,
        default: null,
        ref: "restaurant",
      },
      averageRating: {
        type: String,
        default: null
      },
      reviewCount: {
        type: Number,
        default: 0, 
      },
      userReview: [
        {
            userId: {
            type: ObjectId,
            default: null,
            ref: "user",
          },
          userReviewComment: {
            type: String,
            default: null,
          },
          overallrating: {
            type: Number,
            default: 0,
          },
          averageRating: {
            type: String,
            default: null,
          },
          uploadImages: [
            {
              Image: {
                type: String,
              },
              filename: {
                type: String,
              },
            },
          ],
          date:{
            type: Date,
          },
        },
      ],
    },
    {
      timestamps: true,
    }
  );
  restaurantReview.plugin(mongoosePaginate);
module.exports = mongoose.model("restaurantReview", restaurantReview, "restaurantReview");
