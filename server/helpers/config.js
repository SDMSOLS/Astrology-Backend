module.exports = function () {
  var env = "devEnv";
  var devEnv = {
    // PORT: 8094,
    PORT: 3000,
    // DB_URL: "mongodb://localhost/AstrologDB",
    DB_URL: "mongodb://gloryadmin:Bravo910312!@13.235.121.12:27017/glory",
      //  DB_URL: "mongodb://foodtabledbadmin:cascade2022pentagon@65.0.95.32:27017/foodtablev1db",
    secretKey: "<@FoodTable@>",
  };
  return env == "devEnv" ? devEnv : devEnv
};