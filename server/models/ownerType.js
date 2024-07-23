var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    ownerType = new Schema(
        {
            owner: {
                type: String,
                default: null,
            },
            manager: {
                type: String,
                default: null,
            },
            ownerManager: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
ownerType.plugin(mongoosePaginate);
module.exports = mongoose.model("ownerType", ownerType, "ownerType");


