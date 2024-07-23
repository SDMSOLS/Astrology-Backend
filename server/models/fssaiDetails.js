var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    fssaiDetails = new Schema(
        {
            restaurantId: {
                type: ObjectId,
                default: null,
                ref: "restaurant",
            },
            registrationNumber: {
                type: String,
                default: null,
            },
            licenseType: {
                type: String,
                default: null,
            },
            firmName: {
                type: String,
                default: null,
            },
            address: {
                type: String,
                default: null,
            },
            expiryDt: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
fssaiDetails.plugin(mongoosePaginate);
module.exports = mongoose.model("fssaiDetails", fssaiDetails, "fssaiDetails");


