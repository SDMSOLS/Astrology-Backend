var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    subCategory = new Schema({
        categoryId: {
            type: ObjectId,
            default: null,
            ref: "category",
          },
        name: {
            type: String,
            default: null,
        }
       
    },{
        timestamps:true
    })

subCategory.plugin(mongoosePaginate);
module.exports = mongoose.model('subCategory', subCategory, 'subCategory');