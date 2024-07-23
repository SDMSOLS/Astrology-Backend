var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    docCategory = new Schema(
        {
            menu: {
                type: String,
                default: null,
            },
            item: {
                type: ObjectId,
                default: null,
                ref: "item",
            },
            pan: {
                type: String,
                default: null,
            },
            passbook: {
                type: String,
                default: null,
            },
            cheque: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
docCategory.plugin(mongoosePaginate);
module.exports = mongoose.model("docCategory", docCategory, "docCategory");


