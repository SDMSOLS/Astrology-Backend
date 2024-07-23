var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    userUserRole = new Schema(
        {
            userId: {
                type: String,
                default: null,
            },
            userRoleId: {
                type: ObjectId,
                default: null,
                ref: "userRole",
            },
        },
        {
            timestamps: true
        }
    );
userUserRole.plugin(mongoosePaginate);
module.exports = mongoose.model("userUserRole", userUserRole, "userUserRole");


