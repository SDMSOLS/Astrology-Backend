
const mongoose =require('mongoose')
Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    plantFooter = new Schema({
    positionId: {
        type: Number,
        default: 0, 
    },
    name: {
        type: String,
        default: null,
    },
    urlLink: {
        type: String,
        default: null,
      },

    }, {
        timestamps: true
    })
    module.exports = mongoose.model('plantFooter', plantFooter, 'plantFooter');
