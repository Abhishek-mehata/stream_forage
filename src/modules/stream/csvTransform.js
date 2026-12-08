// /modules/stream/csvTransform.js
const stream = require("node:stream");

function validateAge(age) {
    if (age == undefined || age.trim() === '') {
        return {
            value: null,
            isValid: false
        };
    }
    const numericAge = Number(age);

    if (numericAge < 0 || Number.isNaN(numericAge) || !Number.isInteger(numericAge)) {
        return {
            value: null,
            isValid: false
        };
    }

    return {
        value: numericAge,
        isValid: true
    };;
}

function validateEmail(email) {

    if (typeof email !== "string" || !email.trim()) {
        return {
            value: null,
            isValid: false
        };
    }

    const normalizedEmail = email.trim();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(normalizedEmail)) {
        return {
            value: null,
            isValid: false
        };
    }
    return {
        value: normalizedEmail,
        isValid: true
    };
}


function createCSVTransform() {
    const stats = {
        totalRecords: 0,
        validRecords: 0,
        invalidRecords: 0,
        invalidEmails: 0,
        invalidAges: 0
    };

    const transformStream = new stream.Transform({
        writableObjectMode: true,

        transform(record, encoding, callback) { // receive chunk
            try {

                stats.totalRecords++;

                const ageValidation = validateAge(record.age);
                const emailValidation = validateEmail(record.email);

                if (!ageValidation.isValid) {
                    stats.invalidAges++;
                }
                if (!emailValidation.isValid) {
                    stats.invalidEmails++;
                }

                if (emailValidation.isValid && ageValidation.isValid) {
                    stats.validRecords++;
                } else {
                    stats.invalidRecords++;
                }

                const processedData = {
                    ...record,
                    email: emailValidation.value,
                    age: ageValidation.value,
                };


                callback(null, JSON.stringify(processedData) + "\n")
            } catch (error) {
                callback(error)
            }
        }
    })

    transformStream.stats = stats;
    return transformStream;
}

module.exports = {
    createCSVTransform
}