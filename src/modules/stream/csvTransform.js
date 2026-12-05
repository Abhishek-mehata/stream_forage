// /modules/stream/csvTransform.js
const stream = require("node:stream");

function validateAge(age) {
    if (age == undefined || age.trim() === '') {
        return null;
    }
    const numericAge = Number(age);

    if (numericAge < 0 || Number.isNaN(numericAge) || !Number.isInteger(numericAge)) {
        return null;
    }

    return age;
}

function validateEmail(email) {

    if (typeof email !== "string" || !email.trim()) {
        return null;
    }

    const normalizedEmail = email.trim();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(normalizedEmail)) {
        return null;
    }
    return normalizedEmail;
}


function createCSVTransform() {
    return new stream.Transform({
        writableObjectMode: true,

        transform(record, encoding, callback) { // receive chunk
            try {
                // const processedData = Object.values(record).join("\t");

                const processedData = {
                    ...record,
                    email: validateEmail(record.email),
                    age: validateAge(record.age)
                };
                // callback(null, processedData + "\n")
                callback(null, JSON.stringify(processedData) + "\n")
            } catch (error) {
                callback(error)
            }
        }
    })
}

module.exports = {
    createCSVTransform
}