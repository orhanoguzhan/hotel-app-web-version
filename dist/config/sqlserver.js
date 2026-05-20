"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSqlPool = getSqlPool;
exports.closeSqlPool = closeSqlPool;
const mssql_1 = __importDefault(require("mssql"));
const config = {
    server: 'DESKTOP-SFEU4LB',
    database: 'RmosFront',
    user: 'sa',
    password: 'anadolu72',
    options: { encrypt: false, trustServerCertificate: true },
    connectionTimeout: 5000,
    requestTimeout: 10000,
};
let pool = null;
async function getSqlPool() {
    if (pool)
        return pool;
    pool = await mssql_1.default.connect(config);
    return pool;
}
async function closeSqlPool() {
    if (pool) {
        await pool.close();
        pool = null;
    }
}
//# sourceMappingURL=sqlserver.js.map