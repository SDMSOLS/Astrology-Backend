module.exports = function () {
  var env = "devEnv";
  var devEnv = {
    PORT: 8094,
    // PORT: 3000,
    // DB_URL: "mongodb://localhost/FoodTableDB",
    DB_URL: "mongodb://foodtabledbadmin:cascade2022pentagon@15.207.224.29:27017/foodtablev1db",
    secretKey: "<@FoodTable@>",
  };
  return env == "devEnv" ? devEnv : devEnv
};