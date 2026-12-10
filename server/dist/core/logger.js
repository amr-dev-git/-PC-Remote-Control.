"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
exports.createModuleLogger = createModuleLogger;
const pino_1 = __importDefault(require("pino"));
const config_1 = require("./config");
const transports = [
    {
        target: 'pino-pretty',
        options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
        },
        level: config_1.config.logging.level,
    },
];
if (config_1.config.logging.file) {
    transports.push({
        target: 'pino/file',
        options: { destination: config_1.config.logging.file },
        level: config_1.config.logging.level,
    });
}
exports.logger = (0, pino_1.default)({
    level: config_1.config.logging.level,
    transport: transports.length === 1 ? transports[0] : { targets: transports },
    base: {
        service: 'andrion-server',
        version: process.env.npm_package_version || '1.0.0',
    },
});
// Child loggers for different modules
function createModuleLogger(module) {
    return exports.logger.child({ module });
}
exports.default = exports.logger;
