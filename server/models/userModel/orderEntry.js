var mongoose = require("mongoose"),
  Schema = mongoose.Schema,
  mongoosePaginate = require("mongoose-paginate"),
  ObjectId = Schema.ObjectId,
  orderEntry = new Schema(
    {
      orderNo: {
        type: String,
        default: null,
      },
    },
    {
      timestamps: true
    }
  );
orderEntry.plugin(mongoosePaginate);
module.exports = mongoose.model("orderEntry", orderEntry, "orderEntry");
