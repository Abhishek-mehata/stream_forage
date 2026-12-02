const { getSystemHealth } = require("./health.service");

const getHealth = (req, res) => {
    try {
        const health = getSystemHealth()

        const statusCode =
            health.status == "healthy" ? 200 :
                health.status == "degraded" ? 503 : 200;


        return res.status(statusCode).json({
            success: health.status,
            data: health
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Health Status Check Failed",
            error: error.message
        });
    }
};


module.exports = { getHealth }

