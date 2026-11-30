const mongoose = require('mongoose');


const dbconn = async() => {
try {
    
    await mongoose.connect(process.env.DBPath)
    console.log("this db running ")
} catch (error) {
    console.log(error)
}
}


dbconn()

module.exports = dbconn;