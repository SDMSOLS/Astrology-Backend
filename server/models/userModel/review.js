const mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  review = new Schema(
    {
      productId: {
        type: ObjectId,
        default: null,
        ref: "product",
      },
      review: [
        {
            custId: {
            type: ObjectId,
            default: null,
            ref: "customer",
          },
          description: {
            type: String,
            default: null,
          },
          rating: {
            type: Number,
            default: 0,
          },
          reviewImages: [
            {
              Image: {
                type: String,
              },
              filename: {
                type: String,
              },
            },
          ],
          reviewVideos: [
            {
              video: {
                type: String,
              }
            },
          ],
          reviewDate:{
            type: Date,
          },
        },
      ],
    },
    {
      timestamps: true,
    }
  );
review.plugin(mongoosePaginate);
module.exports = mongoose.model("review", review, "review");
