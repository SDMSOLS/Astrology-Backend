var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    address = new Schema(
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
            selected: {
                type: Boolean,
                default: false,
            },
            status: {
                type: Boolean,
                default: true,
            }
        },
        {
            timestamps: true
        }
    );
address.plugin(mongoosePaginate);
module.exports = mongoose.model("address", address, "address");


