var mongoose = require("mongoose"),
  Schema = mongoose.Schema,
  mongoosePaginate = require("mongoose-paginate"),
  ObjectId = Schema.ObjectId,
  payment = new Schema(
    {
      userId: {
        type: ObjectId,
        default: null,
        ref: "user"
      },
      productId: {
        type: ObjectId,
        default: null,
        ref: "product"
      },
      orderDetailsId: {
        type: ObjectId,
        default: null,
        ref: "orderDetails"
      },
      transactionId: {
        type: String,
        default: null,
      },
      amount: {
        type: String,
        default: null,
      },
      amountPaid: {
        type: String,
        default: null,
      },
      couponUsed: {
        type: String,
        default: null,
      },
      currency: {
        type: String,
        default: null
      },
      invoice: {
        type: String,
        default: null
      },
      paymentMode: {
        type: String,
        default: null,
      },
      netEarning: {
        type: String,
        default: null,
      },
      paymentGetwayFee: {
        type: String,
        default: null,
      },
      platFormFree: {
        type: String,
        default: null,
      },
      orderNumber: {
        type: String,
        default: null,
      },
     
    },

    {
      timestamps: true
    }
  );
payment.plugin(mongoosePaginate);
module.exports = mongoose.model("payment", payment, "payment");
