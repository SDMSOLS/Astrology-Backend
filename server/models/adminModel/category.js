var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    category = new Schema({
        name: {
            type: String,
            default: null,
        }
    },{
        timestamps:true
    })

category.plugin(mongoosePaginate);
module.exports = mongoose.model('category', category, 'category');