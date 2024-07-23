var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    user = new Schema(
        {
            name: {
                type: String,
                default: null,
            },
            email: {
                type: String,
                default: null,
            },
            role: {
                type: ObjectId,
                default: null,
                ref: "userRole",
            },
            password: {
                type: String,
                default: null,
            },
            phone: {
                type: String,
                default: null,
            },
            isActive: {
                type: Boolean,
                default: false
            },
            isOrderNotification: {
                type: Boolean,
                default: false
            },
            isOfferNotification: {
                type: Boolean,
                default: false
            },
            address: [
                {
                    type: ObjectId,
                    defualt: null,
                    ref: "address",
                },
            ],
            notificationToken: {
                type: String,
                default: null,
            },
            rewardPointsCredit: {
                type: Number,
                default: 0
            },
            favorites: {
                type: ObjectId,
                default: null,
                ref: "restaurant",
            },
            otpExpireTime: {
                type: String,
                default: null,
            },
            otp: {
                type: Number,
                default: null,
            },
            verifyOtp: {
                type: Boolean,
                default: false,
            },
        },
        {
            timestamps: true
        }
    );
user.plugin(mongoosePaginate);
module.exports = mongoose.model("user", user, "user");


