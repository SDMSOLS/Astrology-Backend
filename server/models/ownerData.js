var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    ownerData = new Schema(
        {
            restaurants: {
                type: ObjectId,
                default: null,
                ref: "restaurant",
            },
            ownerName: {
                type: String,
                default: null,
            },
            ownerEmail: {
                type: String,
                default: null,
            },
            ownerNumber: {
                type: String,
                default: null,
            },
            userType: {
                type: String,
                default: null,
            },
            isManagerOwnerSame: {
                type: Boolean,
                default: false
            },
            wantToGetUpdatesViaWhatsApp: {
                type: Boolean,
                default: false
            },
            whatsAppNumber: {
                type: String,
                default: null,
            },
            pushToken: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
ownerData.plugin(mongoosePaginate);
module.exports = mongoose.model("ownerData", ownerData, "ownerData");


