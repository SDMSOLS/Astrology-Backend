var mongoose = require("mongoose");
(mongoosePaginate = require("mongoose-paginate")), (Schema = mongoose.Schema);
ObjectId = Schema.ObjectId;
favRestuarant = new Schema(
  {
    userId: {
      type: ObjectId,
      default: null,
      ref: "user",
    },
    restaurantId: {
      type: ObjectId,
      default: null,
      ref: "restaurant",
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
favRestuarant.plugin(mongoosePaginate);
module.exports = mongoose.model("favRestuarant", favRestuarant, "favRestuarant");