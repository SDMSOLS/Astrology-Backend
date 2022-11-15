var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    productOrder = new Schema({
        orderNo: {
            type: ObjectId,
            default: null,
            ref: "order",
          },
          productId: {
            type: ObjectId,
            default: null,
            ref: "product",
        }
    },{
        timestamps:true
    })

productOrder.plugin(mongoosePaginate);
module.exports = mongoose.model('productOrder', productOrder, 'productOrder');