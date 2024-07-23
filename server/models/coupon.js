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
      couponType: {
        type: String,
        default: null
      },
      userType: {
        type: String,
        default: null
      },
      users: [
        {
          userId: {
            type: ObjectId,
            default: null,            
          },          
          emailId: {
            type: String,
            default: null,
          },
          isCouponUsed: {
            type: Number,
            default: 0, // status 1 is Active and 0 is inActive/delete
          },
        },
      ], 
      restaurantUsers: [
        {
          restaurantId: {
            type: ObjectId,
            default: null,            
          },          
          restaurantEmailId: {
            type: String,
            default: null,
          },
          isCouponUsed: {
            type: Number,
            default: 0, // status 1 is Active and 0 is inActive/delete
          },
        },
      ],  
      // emailId: {
      //   type: String,
      //   default: null,
      // },
      discountedPrice: {
        type: String,
        default: null
      },
      discountPercentage: {
        type: String,
        default: null
      },
      description: {
        type: String,
        default: null,
      },
      couponExpirationDate: { type: Date },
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
