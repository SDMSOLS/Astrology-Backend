var mongoose = require("mongoose");
(mongoosePaginate = require("mongoose-paginate")), (Schema = mongoose.Schema);
ObjectId = Schema.ObjectId;
contentDeliveryLocation = new Schema(
    {
        contentCategory: {//0-Product, 1 - Review, 2-Seller
            type: Number,
            default: 0,
        },
        contentCategoryId: [
            {
                reviewId: {
                    type: ObjectId,
                    default: null,
                    ref: "review",
                  },
                  productId: {
                    type: ObjectId,
                    default: null,
                    ref: "product",
                  },
                  sellerId: {
                    type: ObjectId,
                    default: null,
                    ref: "seller",
                  },
                images: [
                    {
                        filePath: {
                            type: String,
                        },
                        filename: {
                            type: String,
                        },
                        isDefault: {//0 - Not Default, 1-Default
                            type: Number,
                            default: 0,
                        },
                    },
                ],
                videos: [
                    {
                        filePath: {
                            type: String,
                        },
                         filename: {
                            type: String,
                        },
                        isDefault: {//0 - Not Default, 1-Default
                            type: Number,
                            default: 0,
                        },
                    },
                ],
                docs: [
                    {
                        filePath: {
                            type: String,
                        },
                         filename: {
                            type: String,
                        },
                        isDefault: {//0 - Not Default, 1-Default
                            type: Number,
                            default: 0,
                        },
                    },
                ], 
            }
        ],

    },
    {
        timestamps: true,
    }
);
contentDeliveryLocation.plugin(mongoosePaginate);
module.exports = mongoose.model("contentDeliveryLocation", contentDeliveryLocation, "contentDeliveryLocation");