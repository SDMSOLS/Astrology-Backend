var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    numerologyContent = new Schema(
        {
            psychicDescription: {
                type: String,
                default: null,
            },
            destinyDescription: {
                type: String,
                default: null,
            },
            universalDescription: {
                type: String,
                default: null,
            },
            value: {
                type: String,
                default: null,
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
numerologyContent.plugin(mongoosePaginate);
module.exports = mongoose.model("numerologyContent", numerologyContent, "numerologyContent");