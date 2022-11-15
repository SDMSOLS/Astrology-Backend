var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  location = new Schema(
    {
      userId: {
        type: ObjectId,
        default: null,
        ref: "user",
    },
      locationType: {
        type: Number,
        default: 0,
      },
      country: {},
      state: {},
      city: {},
      line1: {
        type: String,
        default: null,
      },
      line2: {
        type: String,
        default: null,
      },
      zipCode: {
        type: String,
        default: null,
      },
      isDefault: {
        type: Boolean,
        default: null,
      },
      IsVerified: {
        type: Boolean,
        default: null,
      },
    },
    {
      timestamps: true,
    }
  );

  location.plugin(mongoosePaginate);
module.exports = mongoose.model("location", location, "location");
//module.exports  = mongoose.model('session', session, 'session');