var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    gstPanDetails = new Schema(
        {
            gstCategory: {
                type: String,
                default: null,
            },
            pan: {
                type: String,
                default: null,
            },
            ownerId: {
                type: ObjectId,
                default: null,
                ref: "OwnerData",
            },
            fileInfo: {
                type: ObjectId,
                default: null,
                ref: "fileStorage",
            },
        },
        {
            timestamps: true
        }
    );
gstPanDetails.plugin(mongoosePaginate);
module.exports = mongoose.model("gstPanDetails", gstPanDetails, "gstPanDetails");


