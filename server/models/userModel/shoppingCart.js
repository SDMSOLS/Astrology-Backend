var mongoose = require("mongoose");
(mongoosePaginate = require("mongoose-paginate")), (Schema = mongoose.Schema);
ObjectId = Schema.ObjectId;
shoppingCart = new Schema(
  {
    custId: {
      type: ObjectId,
      default: null,
      ref: "customer",
    },
    productId: {
      type: ObjectId,
      default: null,
      ref: "product",
    },
    expiryDateTime: {
        type: Number,
        default: null,
    }

  },
  {
    timestamps: true,
  }
);
shoppingCart.plugin(mongoosePaginate);
module.exports = mongoose.model("shoppingCart", shoppingCart, "shoppingCart");