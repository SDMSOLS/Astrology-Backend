var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    foodType = new Schema(
        {
          
            name: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
foodType.plugin(mongoosePaginate);
module.exports = mongoose.model("foodType", foodType, "foodType");


