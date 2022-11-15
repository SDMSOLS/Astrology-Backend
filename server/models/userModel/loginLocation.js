var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  loginLocation = new Schema(
    {
      userId: {
        type: ObjectId,
        default: null,
        ref: "user",
      },
      loginTime: {
        type: Number,
        default: null,
      },
      country: {
        type: String,
        default: null,
      },
      state: {
        type: String,
        default: null,
      },
      city: {
        type: String,
        default: null,
      },
      lat: {
        type: String,
        default: null,
      },
      lng: {
        type: String,
        default: null,
      },
    },
    {
      timestamps: true,
    }
  );

  loginLocation.plugin(mongoosePaginate);
module.exports = mongoose.model("loginLocation", loginLocation, "loginLocation");
//module.exports  = mongoose.model('session', session, 'session');