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
          
            image: {
                type: String,
                default: null,
            },
          
            isActive: {
                type: Boolean,
                default: false,
            },
            country: {},
            state: {},
            city: {},
            presentAddress: {
                type: String,
                default: null,
            },

            address: [
                {
                    type: ObjectId,
                    defualt: null,
                    ref: "address",
                },
            ],
            role: {
                type: ObjectId,
                default: null,
                ref: "userRole",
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
            registrationPaymentStatus: {
                type: Number, //0 for inactive 1 for active
                default: 0,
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
user.plugin(mongoosePaginate);
module.exports = mongoose.model("user", user, "user");