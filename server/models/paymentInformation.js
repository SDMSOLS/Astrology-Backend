var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    paymentInformation = new Schema({
        paymentMethod: {
            type: String,
            default: null,
        },
        paymentId: {
            type: String,
            default: null,
        },
        /* Added by chandan on 8th May 2023 */
        userId: {
          type: ObjectId,
          default: null,
          refPath: "user",
        },
          isSuccess: {
            type: Boolean,
            default: false
          },
           amount: {
            type: String,
            default: null,
        },
       
          getwayTax: {
            type: String,
            default: null,
          },
          platFormFeePercentage: {
            type: String,
            default: null,
          },
          platFormFee: {
            type: String,
            default: null,
          },
          invoice: {
            type: String,
            default: null
          },
          orderId: {
            type: ObjectId,
            default: null,
            ref: "order",
          },
          transactionId: {
            type: String,
            default: null
          },
          itemId: [
            {
                type: ObjectId,
                defualt: null,
                ref: "item",
            },
        ],
          dtCreated: { 
            type: Date
        },
    },{
        timestamps:true
    })

paymentInformation.plugin(mongoosePaginate);
module.exports = mongoose.model('paymentInformation', paymentInformation, 'paymentInformation');