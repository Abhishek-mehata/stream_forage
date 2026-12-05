```js
// /modules/stream/csvProcessor.js
const stream = require("node:stream");
const fs = require("node:fs");
// const csv = require("csv-parser");


fs.readFile("data.csv", "utf-8", (err, data) => {
    if (err) console.log(err);
    console.log(data)
})

```


```js
// /modules/stream/csvProcessor.js
const stream = require("node:stream");
const fs = require("node:fs");
// const csv = require("csv-parser");


fs.readFile("data.csv", "utf-8", (err, data) => {
    if (err) console.log(err);
    // console.log(data)

    // console.log(data.split("\n"))
    rows = data.split("\n").map(line => line.split(","));
    // console.log(rows)

    // printing into tabular format
    rows.forEach(row => {
        console.log(row.join("\t"))
    });
});
```