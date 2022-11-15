
const mongoose =require('mongoose')
Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    medicine = new Schema({
    headId: {
        type: Number,
        default: 0, // 1 for Admin
    },
    name: {
        type: String,
        default: null,
    },
    urlLink: {
        type: String,
        default: null,
      },
    children: [
        {
            positionId: {
                type: Number,
                default: 0, // 2 for 2nd step
            },
            name: {
                type: String,
                default: null,
            },
            urlLink: {
                type: String,
                default: null,
              },
            subChild: [{
                positionId: {
                    type: Number,
                    default: 0, // 3 for 3rd step
                },
                name: {
                    type: String,
                    default: null,
                },
                urlLink: {
                    type: String,
                    default: null,
                  },
            }]
        }],

    }, {
        timestamps: true
    })
    module.exports = mongoose.model('medicine', medicine, 'medicine');
