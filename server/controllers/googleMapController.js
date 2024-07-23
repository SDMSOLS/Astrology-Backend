const sendResponse = require("../helpers/responseHandler");
var crypto = require('crypto');
const axios = require('axios');
const { Client, TravelMode } = require("@googlemaps/google-maps-services-js");
const { env } = require('process');
const client = new Client({});

const CONSUMERKEY = '5gXZzYaGm7XEGKVvBRCPTQEuN';
const CONSUMERSECRET = 'EK9ufvVjAoDXcDJmuVmAHsEcJJXoELNSzqKv7uQIrgQyG6G7WC';
const TOKENKEY = '1594660891127160838-B3ANh8d3WYOdYC68cg6aqalQ5s0Eb8';
const TOKENSECRET = 'kJBC4angyEQ6XydJFj9hFMsZWsZ5loKqsDemXj7ctdoDo';
function distanceMatrixMethod() { }
// module.exports = {

distanceMatrixMethod.prototype.distanceMatrix = async function distanceMatrix(origins, destinations) {
    try {

        var config = {
            method: 'get',
            url: 'https://maps.googleapis.com/maps/api/distancematrix/json?departure_time=now&mode=driving&origins=Baramunda Housing Board Colony&destinations=20.25808,85.83487&units=metric&key=AIzaSyBKCEYxS3zsHKPjkRADNO6FZqAXU9twzKQ',
            headers: {}
        };

        axios(config)
            .then(function (response) {

                return response;

            }).catch(function (error) {
                console.error(error);
                return error.message;
            });



    } catch (error) {
        console.log(error);
    }
}


// distanceMatrix: async (req, res) => {
//     try {

//         let origin = req.body.origin;
//         let destination = req.body.destination;
//         var config = {
//             method: 'get',
//             url: 'https://maps.googleapis.com/maps/api/distancematrix/json?departure_time=now&mode=driving&origins=Baramunda Housing Board Colony&destinations=20.25808,85.83487&units=metric&key=AIzaSyBKCEYxS3zsHKPjkRADNO6FZqAXU9twzKQ',
//             headers: { }
//           };

//           axios(config)
//           .then(function (response) {
//             //console.log(JSON.stringify(response.data));
//             sendResponse.to_user(
//                 res,
//                 200,
//                 null,
//                 response.data,
//                 "Google map distance data"
//             );
//           })
//           .catch(function (error) {
//             console.error(error);
//             sendResponse.to_user(res, 400, error, error.message);
//           });
//     } catch (error) {
//         console.log(error);
//         sendResponse.to_user(res, 400, error, error.message);
//     }
// },
// distanceMatrixWithClient: (req, res) => {
//     try {
//         client.distancematrix({
//             params: {
//                 origins: ["20.25871,85.83487"],
//                 destinations: ["20.28642, 85.81145"],
//                 mode: TravelMode.driving,
//                 departure_time: new Date('2023-06-17T19:00:00'),
//                 key: process.env.GOOGLE_MAPS_API_KEY
//             },
//             timeout: 1000
//         }, axios)
//             .then(response => {
//                 let final_response = {
//                     origin: response.data.origin_addresses[0],
//                     destination: response.data.destination_addresses,
//                     time: response.data.rows[0].elements
//                 }
//                 sendResponse.to_user(
//                     res,
//                     200,
//                     null,
//                     final_response,
//                     "Google map distance data"
//                 );
//             })
//             .catch(error => {
//                 sendResponse.to_user(res, 400, error, error.message);
//             })
//     } catch (error) {
//         sendResponse.to_user(res, 400, error, error.message);
//     }
// },
// checkDeliveryZone: (req, res) => {

//     try {
//         class Rectangle {

//             /**
//             * Rectangle constructor
//             * @param {array} sw South-west coorodinate of the rectangle [lat,lng]
//             * @param {array} ne North-east coordinate of the rectangle [lat, lng]
//             * @param {array} se South-east coorodinate of the rectangle [lat,lng]
//             * @param {array} nw North-west coorodinate of the rectangle [lat,lng]
//             * @param {polygon} polygon [sw, nw, ne, se] of the rectangle
//             */
//             constructor(sw, ne, se, nw) {
//                 this.name = "Rectangle";
//                 this.sw = sw;
//                 this.ne = ne;
//                 this.se = se;
//                 this.nw = nw;
//                 this.polygon = [this.sw, this.nw, this.ne, this.se];
//             }

//             /**
//             * Checks if a point is within the reactangle
//             * @param {array} point Coordinates of a point [lat,lng]
//             * @returns true if point is within, false otherwhise
//             */
//             /* contains(point) {
//                 const { sw, ne } = this;
//                 const x = point[0];
//                 const y = point[1];

//                 //if (x < sw[0] || x > ne[0] || y < sw[1] || y > ne[1]) return false;
//                 //return true;
//                 //if(x > sw[0] && x < ne[0] && y > sw[1] && y > ne[1]) return true;
//                 //return false;
//             } */
//             getLongitude(point) {
//                 return point[1];
//             }
//             getLatitude(point) {
//                 return point[0];
//             }
//             containsInPolygon(point) {

//                 try {

//                     let isInside = false;
//                     const totalPolys = this.polygon.length;

//                     for (let i = -1, j = totalPolys - 1; ++i < totalPolys; j = i) {
//                         if (
//                             ((this.getLongitude(this.polygon[i]) <= this.getLongitude(point) &&
//                                 this.getLongitude(point) < this.getLongitude(this.polygon[j])) ||
//                                 (this.getLongitude(this.polygon[j]) <= this.getLongitude(point) &&
//                                     this.getLongitude(point) < this.getLongitude(this.polygon[i]))) &&
//                             this.getLatitude(point) <
//                             ((this.getLatitude(this.polygon[j]) - this.getLatitude(this.polygon[i])) *
//                                 (this.getLongitude(point) - this.getLongitude(this.polygon[i]))) /
//                             (this.getLongitude(this.polygon[j]) - this.getLongitude(this.polygon[i])) +
//                             this.getLatitude(this.polygon[i])
//                         ) {
//                             isInside = !isInside;
//                         }
//                     }
//                     console.log(isInside);
//                     return isInside;
//                 } catch (error) {
//                     console.log(error.message);
//                 }

//             }
//         }
//         let rectangle = new Rectangle([20.2852995, 85.8076601], [20.288721, 85.8095806], [20.2870505, 85.8105784], [20.2869499, 85.8066302]);
//         if (rectangle.containsInPolygon([20.28532, 85.80766])) {
//             sendResponse.to_user(
//                 res,
//                 200,
//                 null,
//                 null,
//                 "Supplied co-ordinates falls within the delivery zone"
//             );
//         } else {
//             sendResponse.to_user(
//                 res,
//                 200,
//                 null,
//                 null,
//                 "Supplied co-ordinates doesn't fall within the delivery zone"
//             );
//         }
//     } catch (error) {
//         sendResponse.to_user(res, 400, error, error.message);
//     }
// },
module.exports = new distanceMatrixMethod();

