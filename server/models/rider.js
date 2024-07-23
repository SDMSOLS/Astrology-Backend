var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    rider = new Schema(
        {
            name: {
                type: String,
                default: null,
            },
            password: {
                type: String,
                default: null,
            },
            email: {
                type: String,
                default: null,
            },
            phone: {
                type: String,
                default: null,
            },
            addharNo: {
                type: String,
                default: null,
            },
            address: {
                type: String,
                default: null,
            },
            image: {
                type: String,
                default: null,
            },
            // DocUpload: {
            //     type: String,
            //     default: null,
            // },
            fileType: {
                type: String,
                default: null,
            },
            drivingLicense: {
                type: ObjectId,
                default: null,
                ref: "fileStorage", 
            },
            available: {
                type: Boolean,
                default: false,
            },
            zone: {
                type: ObjectId,
                default: null,
                ref: "zone",
            },
            isActive: {
                type: Boolean,
                default: false,
            },
            location: {
                type: ObjectId,
                default: null,
                ref: "point",
            },
            role: {
                type: ObjectId,
                default: null,
                ref: "userRole",
            },

            bankDetails: {
                type: ObjectId,
                default: null,
                ref: "bankDetails",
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
            status: {
                type: Number,
                default: 0, 
              }
        },
        {
            timestamps: true
        }
    );
rider.plugin(mongoosePaginate);
module.exports = mongoose.model("rider", rider, "rider");