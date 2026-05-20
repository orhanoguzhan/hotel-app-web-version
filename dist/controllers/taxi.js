"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRequestsByRoom = exports.deleteRequest = exports.assignCompany = exports.updateRequestStatus = exports.createRequest = exports.getRequests = exports.deleteCompany = exports.updateCompany = exports.createCompany = exports.getCompany = exports.getCompanies = void 0;
const Taxi_1 = require("../models/Taxi");
const getCompanies = async (req, res) => {
    try {
        const data = await Taxi_1.TaxiModel.getAllCompanies();
        res.json({ data });
    }
    catch (error) {
        console.error('Get taxi companies error:', error);
        res.status(500).json({ error: 'Failed to get taxi companies' });
    }
};
exports.getCompanies = getCompanies;
const getCompany = async (req, res) => {
    try {
        const company = await Taxi_1.TaxiModel.getCompanyById(req.params.id);
        if (!company)
            return res.status(404).json({ error: 'Company not found' });
        res.json(company);
    }
    catch (error) {
        console.error('Get taxi company error:', error);
        res.status(500).json({ error: 'Failed to get taxi company' });
    }
};
exports.getCompany = getCompany;
const createCompany = async (req, res) => {
    try {
        const company = await Taxi_1.TaxiModel.createCompany(req.body);
        res.status(201).json({ data: company });
    }
    catch (error) {
        console.error('Create taxi company error:', error);
        res.status(500).json({ error: 'Failed to create taxi company' });
    }
};
exports.createCompany = createCompany;
const updateCompany = async (req, res) => {
    try {
        const company = await Taxi_1.TaxiModel.updateCompany(req.params.id, req.body);
        if (!company)
            return res.status(404).json({ error: 'Company not found' });
        res.json({ data: company });
    }
    catch (error) {
        console.error('Update taxi company error:', error);
        res.status(500).json({ error: 'Failed to update taxi company' });
    }
};
exports.updateCompany = updateCompany;
const deleteCompany = async (req, res) => {
    try {
        const deleted = await Taxi_1.TaxiModel.deleteCompany(req.params.id);
        if (!deleted)
            return res.status(404).json({ error: 'Company not found' });
        res.json({ message: 'Company deleted' });
    }
    catch (error) {
        console.error('Delete taxi company error:', error);
        res.status(500).json({ error: 'Failed to delete taxi company' });
    }
};
exports.deleteCompany = deleteCompany;
const getRequests = async (req, res) => {
    try {
        const data = await Taxi_1.TaxiModel.getAllRequests();
        res.json({ data });
    }
    catch (error) {
        console.error('Get taxi requests error:', error);
        res.status(500).json({ error: 'Failed to get taxi requests' });
    }
};
exports.getRequests = getRequests;
const createRequest = async (req, res) => {
    try {
        const userId = req.userId || null;
        const request = await Taxi_1.TaxiModel.createRequest({ ...req.body, user_id: userId });
        res.status(201).json({ data: request });
    }
    catch (error) {
        console.error('Create taxi request error:', error);
        res.status(500).json({ error: 'Failed to create taxi request' });
    }
};
exports.createRequest = createRequest;
const updateRequestStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const request = await Taxi_1.TaxiModel.updateRequestStatus(req.params.id, status);
        if (!request)
            return res.status(404).json({ error: 'Request not found' });
        res.json({ data: request });
    }
    catch (error) {
        console.error('Update taxi request error:', error);
        res.status(500).json({ error: 'Failed to update taxi request' });
    }
};
exports.updateRequestStatus = updateRequestStatus;
const assignCompany = async (req, res) => {
    try {
        const request = await Taxi_1.TaxiModel.assignCompany(req.params.id, req.body.company_id);
        if (!request)
            return res.status(404).json({ error: 'Request not found' });
        res.json({ data: request });
    }
    catch (error) {
        console.error('Assign taxi company error:', error);
        res.status(500).json({ error: 'Failed to assign taxi company' });
    }
};
exports.assignCompany = assignCompany;
const deleteRequest = async (req, res) => {
    try {
        const deleted = await Taxi_1.TaxiModel.deleteRequest(req.params.id);
        if (!deleted)
            return res.status(404).json({ error: 'Request not found' });
        res.json({ message: 'Request deleted' });
    }
    catch (error) {
        console.error('Delete taxi request error:', error);
        res.status(500).json({ error: 'Failed to delete taxi request' });
    }
};
exports.deleteRequest = deleteRequest;
const getRequestsByRoom = async (req, res) => {
    try {
        const data = await Taxi_1.TaxiModel.getRequestsByRoom(req.params.roomCode);
        res.json({ data });
    }
    catch (error) {
        console.error('Get requests by room error:', error);
        res.status(500).json({ error: 'Failed to get requests' });
    }
};
exports.getRequestsByRoom = getRequestsByRoom;
//# sourceMappingURL=taxi.js.map