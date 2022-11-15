var mongoose = require("mongoose");
(mongoosePaginate = require("mongoose-paginate")), (Schema = mongoose.Schema);
ObjectId = Schema.ObjectId;
productWishlist = new Schema(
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
  },
  {
    timestamps: true,
  }
);
productWishlist.plugin(mongoosePaginate);
module.exports = mongoose.model("productWishlist", productWishlist, "productWishlist");