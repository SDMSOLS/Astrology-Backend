const mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  orderReview = new Schema(
    {
      productId: {
        type: ObjectId,
        default: null,
        ref: "product",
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
orderReview.plugin(mongoosePaginate);
module.exports = mongoose.model("orderReview", orderReview, "orderReview");
