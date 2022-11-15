var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    personalInformation = new Schema(
        {
            userId: {
                type: ObjectId,
                default: null,
                ref: "user",
            },
            personalInfoType: {
                type: Number,
                default: 0,
            },
            firstName: {
                type: String,
                default: null,
            },
            middleName: {
                type: String,
                default: null,
            },
            lastName: {
                type: String,
                default: null,
            },
            phoneCode: {
                type: String,
                default: null,
            },
            mobile: {
                type: String,
                default: null,
            },
            homePhone: {
                type: String,
                default: null,
            },
            officePhone: {
                type: String,
                default: null,
            },
            birthDate: {
                type: Date,
                default: null,
            },
        },
        {
            timestamps: true,
        }
    );

personalInformation.plugin(mongoosePaginate);
module.exports = mongoose.model("personalInformation", personalInformation, "personalInformation");
//module.exports  = mongoose.model('session', session, 'session');