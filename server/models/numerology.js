var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    numerology = new Schema(
        {
            resultType: {
                type: String,
                default: null,
            },
           
            description: {
                type: String,
                default: null,
            },
            value: {
                type: String,
                default: null,
            },
            isActive: {
                type: Boolean,
                default: true
            },
        },
        {
            timestamps: true
        }
    );
numerology.plugin(mongoosePaginate);
module.exports = mongoose.model("numerology", numerology, "numerology");