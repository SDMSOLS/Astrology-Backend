var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    myMottoMyCode = new Schema(
        {

            myMotto: {
                type: String,
                default: null,
            },
            myCode: {
                type: String,
                default: null,
            },

            designation: {
                type: String,
                default: null,
            },
            description: {
                type: String,
                default: "",
            },

            uploadImages: {
                type: String,
                default: null,///1.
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
myMottoMyCode.plugin(mongoosePaginate);
module.exports = mongoose.model("myMottoMyCode", myMottoMyCode, "myMottoMyCode");


