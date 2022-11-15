var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  role = new Schema(
    {
      role: {
        type: Number,
        default: null,
      },
      description: {
        type: String,
        default: null,
      },
      previledge: {
        type: String,
        default: null,
      },
    },
    {
      timestamps: true,
    }
  );

  role.plugin(mongoosePaginate);
module.exports = mongoose.model("role", role, "role");
//module.exports  = mongoose.model('session', session, 'session');