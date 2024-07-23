var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    restaurantDetail = new Schema(
        {
            name: {
                type: String,
                default: null,
            },
            image: {
                type: String,
                default: null,
            },
            address: {
                type: String,
                default: null,
            },
            location: {
                type: ObjectId,
                default: null,
                ref: "point",
            },
            deliveryCharges: {
                type: String,
                default: null,
            },
            area: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
restaurantDetail.plugin(mongoosePaginate);
module.exports = mongoose.model("restaurantDetail", restaurantDetail, "restaurantDetail");


