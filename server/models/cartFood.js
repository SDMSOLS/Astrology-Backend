var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    cartFood = new Schema(
        {
            title: {
                type: String,
                default: null,
            },
            description: {
                type: String,
                default: null,
            },
            variation: {
                type: ObjectId,
                default: null,
                ref: "cartVariation",
            },
            image: {
                type: String,
                default: null,
            },
            filename: {
                type: String,
                default: null,
            },
            isActive: {
                type: Boolean,
                default: false,
            },
        },
        {
            timestamps: true
        }
    );
cartFood.plugin(mongoosePaginate);
module.exports = mongoose.model("cartFood", cartFood, "cartFood");


