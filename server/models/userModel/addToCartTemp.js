var mongoose = require("mongoose"),
    Schema = mongoose.Schema,
    mongoosePaginate = require("mongoose-paginate"),
    ObjectId = Schema.ObjectId,
    addToCartTemp = new Schema(
        {
            userId: {
                type: ObjectId,
                default: null,
                ref: "user"
            },
            categoryId: {
                type: ObjectId,
                default: null,
                ref: "category",
            },
            inStock: {
                type: Number,
                default: 0,
            },
            skuNumber: {
                type: String,
                default: null,
            },
            maxRetailPrice: {
                type: Number,
                default: 0,
            },
              sellingPrice: {
                type: Number,
                default: 0,
            },
            specialOfferPrice: {//discount price
              type: Number,
              default: 0,
          },
            name: {
                type: String,
                default: null,
            },
            description: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
addToCartTemp.plugin(mongoosePaginate);
module.exports = mongoose.model("addToCartTemp", addToCartTemp, "addToCartTemp");
