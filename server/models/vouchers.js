var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  vouchers = new Schema(
    {
      code: {
        type: String,
        default: null,
      },
      description: {
        type: String,
        default: null,
      },
      discountType: {
        type: ObjectId,
        default: null,
        ref: "PromotionType",
      },
      type: {
        type: String,
        default: null, //Public Type
      },
      couponableType: {
        type: ObjectId,
        default: null,
        ref: "CouponType",
      },
      multiRestaurantOffer: {
        type: ObjectId,
        default: null,
        ref: "MultiRestaurantOffer",
      },
      commonConstraints: {
        type: ObjectId,
        default: null,
        ref: "CommonConstarints",
      },
      bagConstraints: {
        type: ObjectId,
        default: null,
        ref: "cartConstraints",

      },
      termsAndConditions: {
        type: String,
        default: null,
      },
      isActive: {
        type: Boolean,
        default: false
      },
    },
    {
      timestamps: true
    }
  );
vouchers.plugin(mongoosePaginate);
module.exports = mongoose.model("vouchers", vouchers, "vouchers");


