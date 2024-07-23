var mongoose = require("mongoose"),
  Schema = mongoose.Schema,
  mongoosePaginate = require("mongoose-paginate"),
  ObjectId = Schema.ObjectId,
  Recipes = new Schema(
    {
      title: {
        type: String,
        default: "",
      },
      description: {
        type: String,
        default: "",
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
  Recipes.plugin(mongoosePaginate);
module.exports = mongoose.model("Recipes", Recipes, "Recipes");