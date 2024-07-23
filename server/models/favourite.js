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
    userId: {
      type: ObjectId,
      default: null,
      ref: "user",
    },
    itemId: {
      type: ObjectId,
      default: null,
      ref: "item",
    },
    status: {
      type: Number,
      default: 1, // status 1 is Active and 0 is inActive/delete
    },
  },
  {
    timestamps: true,
  }
);
favourite.plugin(mongoosePaginate);
module.exports = mongoose.model("favourite", favourite, "favourite");