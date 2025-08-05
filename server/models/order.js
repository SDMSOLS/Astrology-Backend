const { number } = require("sharp/lib/is");

var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    order = new Schema(
        {
            orderId: {
                type: String,
                default: null,
            },

            restaurant: [
                {
                    type: ObjectId,
                    defualt: null,
                    ref: "restaurant",
                },
            ],

            deliveryAddress: {
                type: ObjectId,
                default: null,
                ref: "address",
            },
            addressDetails: [
                {
                    address: {
                        type: String,
                        default: null,
                    },
                    latitude: {
                        type: String,
                        default: null,
                    },
                    longitude: {
                        type: String,
                        default: null,
                    },
                },
            ],
            orderItem: [
                {
                    type: ObjectId,
                    defualt: null,
                    ref: "orderItem",
                },
            ],
            user: {
                type: ObjectId,
                default: null,
                ref: "user",
            },
            cartCoupon: {
                type: ObjectId,
                default: null,
                ref: "vouchers",
            },
            donation: {
                type: ObjectId,
                default: null,
                ref: "donation",
            },
            paymentMethod: {
                type: String,
                default: null,
            },
            GST: {
                type: String,
                default: null,
            },
            paidAmount: {
                type: String,
                default: null,
            },
            orderAmount: {
                type: String,
                default: null,
            },
            couponCode: {
                type: String,
                default: null,
            },
            // status: {
            //     type: String,
            //     default: null,/* Placed:1,
            //                      Accepted:2
            //                      Prepared=3
            //                      Cooked=4
            //                      Ready=5
            //                      pickup=6
            //                      delivered=7
            //                      rejected=8//bulk order only. 
            //                      cancel=9 */
            // },
            statuses: [
                {
                    orderStatusId: {
                        type: String,
                        default: null
                    },
                    status: {
                        type: Number,
                        default: 0
                    },
                },

            ],
            paymentStatus: {
                type: String,
                default: null,
            },
            orderStatuses: [
                {
                    orderStatus: [
                        {
                            statusType: {
                                type: String,
                                default: null
                            },
                            time: {
                                type: String,
                                default: ''
                            },
                            reasonForDelay: {
                                type: String,
                                default: ''
                            },

                        },
                    ],
                }

            ],

            reason: {
                type: String,
                default: null,
            },
            isActive: {
                type: Boolean,
                default: false
            },
            isPickupByRider: {
                type: Boolean,
                default: false
            },
            deliveryCharges: {
                type: String,
                default: null,
            },
            rider: {
                type: ObjectId,
                default: null,
                ref: "rider",
            },
            review: {
                type: ObjectId,
                default: null,
                ref: "review",
            },
            arrivalTime: {
                type: Date,
            },
            estimatedTime: {
                type: Date,
            },
            customerExpectationDate: [
                {

                },
            ],
        },
        {
            timestamps: true
        }
    );
order.plugin(mongoosePaginate);
module.exports = mongoose.model("order", order, "order");


