var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  user = new Schema(
    {
      userName: {
        type: String,
        default: null,
      },
      password: {
        type: String,
        default: null,
      },
      emailId: {
        type: String,
        default: null,
      },
      isVerified: {
        type: Boolean,
        default: false
      },
      useType: {
        type: Number,
        default: null,
      },
      role: {
        type: ObjectId,
        default: null,
        ref: "role",
      },
      status: {
        type: Number,
        default: 0 // status 1 is Active and 0 is inActive/delete
      },
      OTP: {
        type: Number,
        default: null
      },
      otpExpireTime: {
        type: Number,
        default: null,
      },
      verifiedOtp: {
        type: Boolean,
        default: false
      },
      lastLoginLocId: {
        type: ObjectId,
        default: null,
        ref: "loginLocation",
      },
    },
    {
      timestamps: true,
    }
  );

user.plugin(mongoosePaginate);
module.exports = mongoose.model("user", user, "user");
//module.exports  = mongoose.model('session', session, 'session');
