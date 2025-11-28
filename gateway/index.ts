import express from "express";
import proxy from "express-http-proxy";
import cors from "cors";

const app = express();

// Configure CORS to allow requests from frontend
app.use(
    cors({
        origin: "http://localhost:3201",
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const auth = proxy("http://localhost:8081", {
    proxyReqOptDecorator: function (proxyReqOpts, srcReq) {
        // Forward all headers from the original request
        proxyReqOpts.headers = {
            ...proxyReqOpts.headers,
            ...srcReq.headers,
        };
        return proxyReqOpts;
    },
});

const messages = proxy("http://localhost:8082", {
    proxyReqOptDecorator: function (proxyReqOpts, srcReq) {
        // Forward all headers from the original request
        proxyReqOpts.headers = {
            ...proxyReqOpts.headers,
            ...srcReq.headers,
        };
        return proxyReqOpts;
    },
});

const notifications = proxy("http://localhost:8083", {
    proxyReqOptDecorator: function (proxyReqOpts, srcReq) {
        // Forward all headers from the original request
        proxyReqOpts.headers = {
            ...proxyReqOpts.headers,
            ...srcReq.headers,
        };
        return proxyReqOpts;
    },
});

app.use("/api/auth", auth);
app.use("/api/messages", messages);
app.use("/api/notifications", notifications);

const server = app.listen(8080, () => {
    console.log("Gateway is Listening to Port 8080");
});

const exitHandler = () => {
    if (server) {
        server.close(() => {
            console.info("Server closed");
            process.exit(1);
        });
    } else {
        process.exit(1);
    }
};

const unexpectedErrorHandler = (error: unknown) => {
    console.error(error);
    exitHandler();
};

process.on("uncaughtException", unexpectedErrorHandler);
process.on("unhandledRejection", unexpectedErrorHandler);