var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    docType = new Schema(
        {
            pdf: {
                type: String,
                default: null,
            },
            image: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
docType.plugin(mongoosePaginate);
module.exports = mongoose.model("docType", docType, "docType");


