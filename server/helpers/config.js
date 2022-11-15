module.exports = function() {
  var env = "devEnv";
  var devEnv = {
    PORT: 8094,
    DB_URL: "mongodb://localhost/PlantMedicineDB",
    secretKey: "<@ayurvedic@>",
  };
 
  return env == "devEnv" ? devEnv : devEnv;
};