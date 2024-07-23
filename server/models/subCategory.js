var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    subCategory = new Schema(
        {
          
            title: {
                type: String,
                default: null,
            },
            image: {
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
subCategory.plugin(mongoosePaginate);
module.exports = mongoose.model("subCategory", subCategory, "subCategory");


