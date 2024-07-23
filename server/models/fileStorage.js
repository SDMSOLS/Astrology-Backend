var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    fileStorage = new Schema(
        {
            fileCategory: {
                type: ObjectId,
                default: null,
                ref: "docCategory",
            },
            fileType: {
                type: String,
                default: null,
            },
            fileName: {
                type: String,
                default: null,
            },
            filePath: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
fileStorage.plugin(mongoosePaginate);
module.exports = mongoose.model("fileStorage", fileStorage, "fileStorage");


