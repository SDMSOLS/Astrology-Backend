var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    donation = new Schema(
        {
            orderId: {
                type: ObjectId,
                defualt: null,
                ref: "order",
            },
            donationAmount: {
                type: String,
                default: null,
            },
            orderAmount: {
                type: String,
                default: null,
            },
            status: {
                type: Number,
                default: 0,
            },

        },
        {
            timestamps: true
        }
    );
donation.plugin(mongoosePaginate);
module.exports = mongoose.model("donation", donation, "donation");


