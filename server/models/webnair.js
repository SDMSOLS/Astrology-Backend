var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    webnair = new Schema({
       
        uploadImages: {
            type: String,
            default: null,///1.
        },
        title: {
            type: String,
            default: null,///1.
        },
        price: {
            type: String,
            default: null,///1.
        },
        date: {
            type: String,
            default: null,///1.
        },
        description: {
            type: String,
            default: null,///1.
        },
        isPublished: {
            type: Boolean,
            default: false
        },
        
    },{
        timestamps:true
    })

    webnair.plugin(mongoosePaginate);
module.exports = mongoose.model('webnair', webnair, 'webnair');