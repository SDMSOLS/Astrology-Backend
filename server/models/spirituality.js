
var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    spirituality = new Schema({
       
        uploadImages: {
            type: String,
            default: null,///1.
        },
        title: {
            type: String,
            default: null,///1.
        },
        spiritualityType: {
            type: String,
            default: null,///1.
        },
        description: {
            type: String,
            default: null,///1.
        },
        benefits: {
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

    spirituality.plugin(mongoosePaginate);
module.exports = mongoose.model('spirituality', spirituality, 'spirituality');