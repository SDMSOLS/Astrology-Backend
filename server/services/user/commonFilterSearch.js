const db = require("../../dbConnection/dao");
let mongoose = require("mongoose");
function commonFilterSearch(){}

commonFilterSearch.prototype.customFilterMethod = async function makeAggregation(
                                        searchKeyword,year,page, rowsPerPage
                                        ) 
                                   
{
      /**
       * Dynamic query build for any random search word input
       * by any media house during custom filter
       */
      var rdmSearchKeyword = {
          $match: {
              $or: [
                    {
                      "payment_docs.headLine": {
                      "$regex": searchKeyword,
                      "$options": "i"   
                      } 
                    },
                  ]
          }
      }
      if(year=='past 3 year'){
        var yearMatch = {
          $match: {
            $or: [
              {
                "payment_docs.createdAt": 2020,
              },
              {
                "payment_docs.createdAt": 2021,
              },
              {
                "payment_docs.createdAt": 2022,
              },
            ],
          }
        }
      }else{
        var yearMatch = {
          $match: {
           "payment_docs.createdAt": Number(year),
              
          }
        }
      }
   
      var project = {
        // "userName":{$concat:["$firstName", " ", "$middleName", " ", "$lastName"]},
        // "userId":"$_id",
        // "updatedAt": "$payment_docs.updatedAt",
        // "headLine": "$payment_docs.headLine",
        // "createdAt":{$year: '$payment_docs.createdAt'}
  //       updatedAt:1,amount: 1,"createdAt":
  // {$year: '$payment_docs.createdAt'}
  updatedAt: 1, amount: 1, "createdAt":
            { $year: '$payment_docs.createdAt' }
      }
      
      var sortBy = {        
          "payment_docs.createdAt": -1        
      }
      
      var facetData = {        
          edges: [
            { $sort: sortBy },
            { $skip: parseInt(page-1)* rowsPerPage },
            { $limit: rowsPerPage },
            { $project: project }
          ],
          pageInfo: [
            { $group: { _id: null, total: { $sum: 1 }} },
          ],         
      }

       const aggregationPipeline = [
        // all my others aggregation pipeline stages
      ];
      if(searchKeyword)
      aggregationPipeline.unshift(rdmSearchKeyword)
      if(yearMatch)
      aggregationPipeline.push(yearMatch)
    var filterResult = await db.user.aggregate([
      {
        "$lookup": {
          "from": "payment",
          "localField": "_id",
          "foreignField": "userId",
          "as": "payment_docs"
        },
        
      },
      
      {
        "$unwind": "$payment_docs"
      },
      
      {
            "$lookup": {
                "from": "product",
                "localField": "payment_docs.productId",
                "foreignField": "_id",
                "as": "product"
            }
        },
        {
            "$unwind": "$product"
        }, 
      ]).append(aggregationPipeline).facet(facetData)     
      
      return filterResult;
}

module.exports = new commonFilterSearch();

