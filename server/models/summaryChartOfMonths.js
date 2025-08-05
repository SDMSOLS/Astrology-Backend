var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    summaryChartOfMonths = new Schema({

        numberValue: {
            type: String,
            default: null,///1.
        },
      
      personality: {
            type: String,
            default: null,///1.
        },
        
        healthProblem: {
            type: String,
            default: null,///1.
        },
        marriagePartnerAndFriendsBornBetween: {
            type: String,
            default: null,///1.
        },
        fortunateColours: {
            type: String,
            default: null,///1.
        },
        fortunateDays: {
            type: String,
            default: null,///1.
        },
       
        fortunateJewels: {
            type: String,
            default: null,///1.
        },
        description: {
            type: String,
            default: null,///1.
        },
        
    },{
        timestamps:true
    })

    summaryChartOfMonths.plugin(mongoosePaginate);
module.exports = mongoose.model('summaryChartOfMonths', summaryChartOfMonths, 'summaryChartOfMonths');