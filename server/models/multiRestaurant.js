var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  multiRestaurant = new Schema(
    {
      restaurant: {
        type: ObjectId,
        default: null,
        ref: "restaurant",////restaurant
      },
    
    },
    {
      timestamps: true
    }
  );
multiRestaurant.plugin(mongoosePaginate);
module.exports = mongoose.model("multiRestaurant", multiRestaurant, "multiRestaurant");


