var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    restaurant = new Schema(
        {
            orderId: {
                type: ObjectId,
                default: null,
                ref: "order",
            },
            orderPrefix: {
                type: String,
                default: null,
            },
            name: {
                type: String,
                default: null,
            },
            description: {
                type: String,
                default: null,
            },
            image: {
                type: String,
                default: null,
            },
            area: {},
            state: {},
            city: {},
            // area: {
            //     type: String,
            //     default: null,
            // },
            fileName: {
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
                type: Number,
                default: 0
            },
            categories: {
                type: ObjectId,
                default: null,
                ref: "category",
            },
            options: {
                type: ObjectId,
                default: null,
                ref: "option",
            },
            addons: {
                type: ObjectId,
                default: null,
                ref: "addon",
            },
            reviewData: {
                type: ObjectId,
                default: null,
                ref: "reviewData",
            },
            zone: {
                type: ObjectId,
                default: null,
                ref: "zone",
            },
            username: {
                type: String,
                default: null,
            },
            password: {
                type: String,
                default: null,
            },
            postalCode: {
                type: String,
                default: null,
            },
            deliveryTime: {
                type: Number,
                default: 0
            },
            minimumOrder: {
                type: Number,
                default: 0
            },
            featured: {
                type: Boolean,
                default: false
              },
              rating: {
                type: String,
                default: null
              },
              isActive: {
                type: Boolean,
                default: false
              },
              closeTime: {
                type: String,
                default: null
              },
              openTime: {
                type: String,
                default: null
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
                default: 0, // 0 for inactive 1 for pending 2 for active
              },
              advanceBookingAvailable: {
                type: Boolean,
                default: false,
              },
              totalAveargeReview: {
                type: Number,
                default: 5, 
              },

              
        },
        {
            timestamps: true
        }
    );
restaurant.plugin(mongoosePaginate);
module.exports = mongoose.model("restaurant", restaurant, "restaurant");


