var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    variationValues = new Schema(
        {
            title: {
                type: String,
                default: null,
            },
            variationOptionId: {
                type: ObjectId,
                default: null,
                ref: "variationOption",
            },
            additionalPrice: {
                type: Number,
                default: 0,
            },
            isDefault: {
                type: Boolean,
                default: false
            },

        },
        {
            timestamps: true
        }
    );
variationValues.plugin(mongoosePaginate);
module.exports = mongoose.model("variationValues", variationValues, "variationValues");


