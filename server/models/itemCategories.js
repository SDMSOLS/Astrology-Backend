var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    itemCategories = new Schema(
        {
            itemId: {
                type: ObjectId,
                default: null,
                ref: "item",///need to change to food
            },
            categoryId: {
                type: ObjectId,
                default: null,
                ref: "category",
            },
            subCategoryId: {
                type: ObjectId,
                default: null,
                ref: "subCategory",
            }
        },
        {
            timestamps: true
        }
    );
    itemCategories.plugin(mongoosePaginate);
module.exports = mongoose.model("itemCategories", itemCategories, "itemCategories");


