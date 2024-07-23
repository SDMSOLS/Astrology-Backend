var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    userRole = new Schema(
        {
            role: {
                type: Number,
                default: 0  //1.restaurant ,2.user, 3.Rider , 9.admin
            },
            roleName: {
                type: String,
                default: null,
            },
            roleNote: {
                type: String,
                default: null,
            },
            previledge: {
                type: String,
                default: null,
            },
            createdByUserID: {
                type: String,
                default: null,
            },
            modifiedByUserId: {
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
userRole.plugin(mongoosePaginate);
module.exports = mongoose.model("userRole", userRole, "userRole");


