var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    responseAwaited = new Schema({
        title: {
            type: String,
            default: null,
        },
        description: {
            type: String,
            default: null,
        },
        restaurantId: { 
            type: ObjectId,
            default: null,
            ref: "restaurant",
          },
          status:{
            type: Number,//1-approve comment,3-await responcecomment,9-reject comment,
            default:0
          },
          dtCreated: { 
            type: Date
        },
        riderId: { 
            type: ObjectId,
            default: null,
            ref: "rider",
          },
    },{
        timestamps:true
    })

responseAwaited.plugin(mongoosePaginate);
module.exports = mongoose.model('responseAwaited', responseAwaited, 'responseAwaited');