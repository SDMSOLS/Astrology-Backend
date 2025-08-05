var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    vastuSastraCategory = new Schema(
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
vastuSastraCategory.plugin(mongoosePaginate);
module.exports = mongoose.model("vastuSastraCategory", vastuSastraCategory, "vastuSastraCategory");


