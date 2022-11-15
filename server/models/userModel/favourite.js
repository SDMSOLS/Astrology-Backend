var mongoose = require("mongoose");
(mongoosePaginate = require("mongoose-paginate")), (Schema = mongoose.Schema);
ObjectId = Schema.ObjectId;
favourite = new Schema(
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
favourite.plugin(mongoosePaginate);
module.exports = mongoose.model("favourite", favourite, "favourite");