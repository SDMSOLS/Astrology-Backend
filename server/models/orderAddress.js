var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    orderAddress = new Schema(
        {
            location: {
                type: ObjectId,
                default: null,
                ref: "point",
            },
            deliveryAddress: {
                type: String,
                default: null,
            },
            details: {
                type: String,
                default: null,
            },
            label: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
orderAddress.plugin(mongoosePaginate);
module.exports = mongoose.model("orderAddress", orderAddress, "orderAddress");


