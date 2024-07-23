var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    nearByData = new Schema(
        {
            restaurants: {
                type: ObjectId,
                default: null,
                ref: "restaurant",
            },
            offers: {
                type: ObjectId,
                default: null,
                ref: "OfferInfo",
            },

        },
        {
            timestamps: true
        }
    );
nearByData.plugin(mongoosePaginate);
module.exports = mongoose.model("nearByData", nearByData, "nearByData");


