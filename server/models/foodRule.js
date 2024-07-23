var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    foodRule = new Schema({
          typeCode: {
            type: String,
            default: null,
          },
          Value: {
            type: Number,
            default: 0,
          },
          Unit: {
            type: String,
            default: '', 
          },
          description: {
            type: String,
            default: null,  
          },
        
    },{
        timestamps:true
    })

    foodRule.plugin(mongoosePaginate);
module.exports = mongoose.model('foodRule', foodRule, 'foodRule');