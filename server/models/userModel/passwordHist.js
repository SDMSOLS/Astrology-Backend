var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  passwordHist = new Schema(
    {
     userId: {
            type: ObjectId,
            default: null,
            ref: "user",
      },
      password: {
        type: String,
        default: null,
      },
      createdAt: {
        type: Date,
        default: null,
      },
      updatedAt: {
        type: Date,
        default: null,
      },
    },
    {
      timestamps: true,
    }
  );

  passwordHist.plugin(mongoosePaginate);
module.exports = mongoose.model("passwordHist", passwordHist, "passwordHist");
//module.exports  = mongoose.model('session', session, 'session');