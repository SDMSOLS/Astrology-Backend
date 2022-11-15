var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  coupon = new Schema(
    {
      couponName: {
        type: String,
        default: null
      },
      productCategory: {
        type: ObjectId,
        default: null,
        ref: "category"
      },
      emailId: {
        type: String,
        default: null,
      },
      discountPercentage: {
        type: String,
        default: null
      },
      description: {
        type: String,
        default: null,
      },
      expiryTime: { type: Date },
      status: {
        type: Number,
        default: 1, // status 1 is Active and 0 is inActive/delete
      },
    },
    {
      timestamps: true,
    }
  );

coupon.plugin(mongoosePaginate);
module.exports = mongoose.model("coupon", coupon, "coupon");
