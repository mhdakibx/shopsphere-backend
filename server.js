import app from "./src/app.js";
import config from "./config/config.js";
import connectDB from "./config/database.js";

const startServer = async () => {
    try {
        await connectDB();

        app.listen(config.PORT, () => {
            console.log(`Server is running on PORT ${config.PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();