var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    ayurvedicCategory = new Schema({
        categoryName: {
            type: String,
            default: null,
        }
    },{
        timestamps:true
    })

ayurvedicCategory.plugin(mongoosePaginate);
module.exports = mongoose.model('ayurvedicCategory', ayurvedicCategory, 'ayurvedicCategory');