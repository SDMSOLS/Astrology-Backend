var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    bankDetails = new Schema(
        {
            restaurantId: {
                type: ObjectId,
                default: null,
                ref: "restaurant",
            },
            beneficiaryName: {
                type: String,
                default: null,
            },
            accountNo: {
                type: String,
                default: null,
            },
            accountType: {
                type: String,
                default: null,
            },
            ifscCode: {
                type: String,
                default: null,
            },
            fileInfo: {
                type: ObjectId,
                default: null,
                ref: "fileStorage",
            },
        },
        {
            timestamps: true
        }
    );
bankDetails.plugin(mongoosePaginate);
module.exports = mongoose.model("bankDetails", bankDetails, "bankDetails");


