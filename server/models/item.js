var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  item = new Schema(
    {
      title: {
        type: String,
        default: null,
      },
      description: {
        type: String,
        default: null,
      },
      price: {
        type: Number,
        default: 0,
      },
      
      image: {
        type: String,
        default: null,
      },
      index: {
        type: Number,
        default: 0
      },
      isActive: {
        type: Boolean,
        default: true
      },
      totalAveargeReview: {
        type: Number,
        default: 3, // 0 for inactive 1 for pending 2 for active
      },
      reviewCount: {
        type: Number,
        default: 0, // 0 for inactive 1 for pending 2 for active
      },
     
    },
    {
      timestamps: true
    }
  );
item.plugin(mongoosePaginate);
module.exports = mongoose.model("item", item, "item");


