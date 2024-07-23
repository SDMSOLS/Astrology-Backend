var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    gstCategory = new Schema(
        {
            restaurant: {
                type: String,
                default: null,
            },
            nonRestaurant: {
                type: String,
                default: null,
            },
            hybrid: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
gstCategory.plugin(mongoosePaginate);
module.exports = mongoose.model("gstCategory", gstCategory, "gstCategory");


