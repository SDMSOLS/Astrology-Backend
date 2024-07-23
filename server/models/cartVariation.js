var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    cartVariation = new Schema(
        {
            title: {
                type: String,
                default: null,
            },
            price: {
                type: String,
                default: null,
            },
            discounted: {
                type: String,
                default: null,
            },
            addons: {
                type: ObjectId,
                default: null,
                ref: "cartAddon",
            },
        },
        {
            timestamps: true
        }
    );
cartVariation.plugin(mongoosePaginate);
module.exports = mongoose.model("cartVariation", cartVariation, "cartVariation");


