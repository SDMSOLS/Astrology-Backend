var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  seller = new Schema(
    {
        userId: {
            type: ObjectId,
            default: null,
            ref: "user",
        },
      companyUrl: {
        type: String,
        default: null,
      },
      description: {
        type: String,
        default: null,
      },
      avgRating: {
        type: Number,
        default: 0,
      },
      ratingCount: {
        type: Number,
        default: 0,
      },
    },
    {
      timestamps: true,
    }
  );

  seller.plugin(mongoosePaginate);
module.exports = mongoose.model("seller", seller, "seller");
//module.exports  = mongoose.model('session', session, 'session');