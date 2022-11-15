var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  cardDetail = new Schema(
    {
      custId: {
        type: ObjectId,
        default: null,
        ref: "customer",
    },
      cardNumber: {
        type: String,
        default: null,
      },
      expiryDate: {
        type: Date,
        default: null,
      },
      cvv: {
        type: Number,
        default: 0,
      },
      isDefault: {
        type: Number,
        default: 0,
      },
    },
    {
      timestamps: true,
    }
  );

  cardDetail.plugin(mongoosePaginate);
module.exports = mongoose.model("cardDetail", cardDetail, "cardDetail");
//module.exports  = mongoose.model('session', session, 'session');