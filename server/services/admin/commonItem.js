const db = require("../../dbConnection/dao");
let mongoose = require("mongoose");
function commonItem() { }

commonItem.prototype.customFilterMethod = async function makeAggregation(
  searchKeyword, categoryId, page, rowsPerPage
) {
  /**
   * Dynamic query build for any random search word input
   * by any media house during custom filter
   */
  

  var rdmSearchKeyword = {
    $match: {
      $or: [
        {
          "orderItem.title": {
            "$regex": searchKeyword,
            "$options": "i"
          }
        },
        {
          "orderItem.description": {
            "$regex": searchKeyword,
            "$options": "i"
          }
        },
      ]
    }
  }


  if (categoryId) {
    var categoryMatch = {
      $match: {
        "campaigns.category": mongoose.Types.ObjectId(categoryId)
      }
    }
 
  } else {
    var categoryMatch = {
      $match: {
        "campaigns.category": categoryId
      }
    }
  }

  var sortBy = {
    "_id":-1
  }

  var facetData = {
    edges: [
      { $sort: sortBy },
      { $skip: parseInt(page - 1) * rowsPerPage },
      { $limit: rowsPerPage }/* ,
            { $project: project } */
    ],
    pageInfo: [
      { $group: { _id: null, total: { $sum: 1 } } },
    ],
  }

  const aggregationPipeline = [
    // all my others aggregation pipeline stages
  ];
  if (searchKeyword)
    aggregationPipeline.unshift(rdmSearchKeyword)
  if (categoryId)
    aggregationPipeline.push(categoryMatch)
  let arrAgg = [];
  // let sort = {
  //   $sort: { createdAt: -1 },
  // };
  // arrAgg.push(sort);
/*   let campaignsValue = {
    $lookup: {
      from: "item",
      localField: "items",
      foreignField: "_id",
      as: "item",
    },
  };
  arrAgg.push(campaignsValue);

  let unwindCampaigns = {
    $unwind: {
      path: "$items",
      preserveNullAndEmptyArrays: true,
    },
  };
  arrAgg.push(unwindCampaigns); */
   
  let subCategories = {
    $lookup: {
      from: "subCategory",
      localField: "subCategories",
      foreignField: "_id",
      as: "subCategory",
    },
  };
  arrAgg.push(subCategories);

  let unwindsubCategories = {
    $unwind: {
      path: "$subCategories",
      preserveNullAndEmptyArrays: true,
    },
  };
  arrAgg.push(unwindsubCategories);

   ////address table
   let itemInformation = {
    $lookup: {
      from: "orderItem",
      localField: "subCategory.orderItem",
      foreignField: "_id",
      as: "orderItem",
    },
  };
  arrAgg.push(itemInformation);

  let unwindItem = {
    $unwind: {
      path: "$orderItem",
      preserveNullAndEmptyArrays: true,
    },
  };
  arrAgg.push(unwindItem);
 
  var filterResult = await db.category.aggregate(arrAgg).append(aggregationPipeline).facet(facetData)
  return filterResult;
}

module.exports = new commonItem();

