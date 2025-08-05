

var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    vastuShastraEntry = new Schema({
       
        uploadImages: {
            type: String,
            default: null,///1.
        },
        title: {
            type: String,
            default: null,///1.
        },
        vastuShastraEntryType: {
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

    vastuShastraEntry.plugin(mongoosePaginate);
module.exports = mongoose.model('vastuShastraEntry', vastuShastraEntry, 'vastuShastraEntry');