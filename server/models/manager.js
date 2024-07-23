var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    manager = new Schema(
        {
            managerName: {
                type: String,
                default: null,
            },
            managerEmail: {
                type: String,
                default: null,
            },
            managerNumber: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
manager.plugin(mongoosePaginate);
module.exports = mongoose.model("manager", manager, "manager");


