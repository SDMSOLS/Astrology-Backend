var mongoose = require('mongoose'),
  mongoosePaginate = require('mongoose-paginate'),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  phonepePaymentDetails = new Schema({
    merchantSubscriptionId: {
      type: String,
      default: null,
    },
    transactionId: {
      type: String,
      default: null,
    },
    subscriptionId: {
      type: String,
      default: null,
    },
    merchantUserId: {
      type: String,
      default: null,
    }
  }, {
    timestamps: true
  })

phonepePaymentDetails.plugin(mongoosePaginate);
module.exports = mongoose.model('phonepePaymentDetails', phonepePaymentDetails, 'phonepePaymentDetails');