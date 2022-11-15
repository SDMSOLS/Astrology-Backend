var mongoose = require("mongoose");
(mongoosePaginate = require("mongoose-paginate")), (Schema = mongoose.Schema);
ObjectId = Schema.ObjectId;
productSavelist = new Schema(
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
productSavelist.plugin(mongoosePaginate);
module.exports = mongoose.model("productSavelist", productSavelist, "productSavelist");