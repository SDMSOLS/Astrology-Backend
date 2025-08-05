var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    gallery = new Schema({
       
        uploadImages: {
            type: String,
            default: null,///1.
        },
        title: {
            type: String,
            default: null,///1.
        },
        galleryType: {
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

    gallery.plugin(mongoosePaginate);
module.exports = mongoose.model('gallery', gallery, 'gallery');