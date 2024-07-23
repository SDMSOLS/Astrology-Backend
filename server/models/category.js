var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    category = new Schema(
        {
          
            title: {
                type: String,
                default: null,
            },
            index: {
                type: Number,
                default: 0
            },
            isActive: {
                type: Boolean,
                default: true
            }
        },
        {
            timestamps: true
        }
    );
category.plugin(mongoosePaginate);
module.exports = mongoose.model("category", category, "category");


