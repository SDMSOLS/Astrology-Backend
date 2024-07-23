var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    variationOption = new Schema(
        {
            title: {
                type: String,
                default: null,
            },
            itemId: {
                type: ObjectId,
                default: null,
                ref: "item",
            },

        },
        {
            timestamps: true
        }
    );
variationOption.plugin(mongoosePaginate);
module.exports = mongoose.model("variationOption", variationOption, "variationOption");


