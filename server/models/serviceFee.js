var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  serviceFee = new Schema(
    {
      feePercentage: {
        type: String,
        default: null,

      },
      serviceType: {
        type: String,
        default: null,

      },
      operator: {
        type: String,
        default: null,

      },
      description: {
        type: String,
        default: null,

      },
      effectiveStartDate: {
        type: String,
        default: null,
      },
      effectiveEndDate: {
        type: String,
        default: null,
      },
      isActive: {
        type: Boolean,
        default: true
    },
    },
    {
      timestamps: true,
    }
  );

serviceFee.plugin(mongoosePaginate);
module.exports = mongoose.model("serviceFee", serviceFee, "serviceFee");
