var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    offer = new Schema(
        {

            name: {
                type: String,
                default: null,
            },
            tag: {
                type: String,
                default: null,
            },
            restaurants: {
                type: ObjectId,
                default: null,
                ref: "offerRestaurant",
            },

        },
        {
            timestamps: true
        }
    );
offer.plugin(mongoosePaginate);
module.exports = mongoose.model("offer", offer, "offer");


