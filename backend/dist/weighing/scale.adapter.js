"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var ScaleAdapter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScaleAdapter = void 0;
const common_1 = require("@nestjs/common");
const serialport_1 = require("serialport");
let ScaleAdapter = ScaleAdapter_1 = class ScaleAdapter {
    logger = new common_1.Logger(ScaleAdapter_1.name);
    ports = new Map();
    liveWeights = new Map();
    async getAvailablePorts() {
        try {
            const physical = await serialport_1.SerialPort.list();
            const physicalPaths = physical.map(p => p.path.toUpperCase());
            const commonComs = Array.from({ length: 9 }, (_, i) => `COM${i + 1}`);
            const extraComs = commonComs
                .filter(c => !physicalPaths.includes(c))
                .map(c => ({ path: c, type: 'unknown' }));
            return [
                ...physical.map(p => ({ path: p.path, type: 'physical' })),
                ...extraComs,
                { path: 'VIRTUAL_COM1', type: 'virtual' },
                { path: 'VIRTUAL_COM2', type: 'virtual' },
                { path: 'VIRTUAL_COM3', type: 'virtual' }
            ];
        }
        catch (e) {
            return [
                { path: 'VIRTUAL_COM1', type: 'virtual' },
                { path: 'VIRTUAL_COM2', type: 'virtual' },
                { path: 'VIRTUAL_COM3', type: 'virtual' }
            ];
        }
    }
    async simulateWeight(sourcePort, targetPort, weight) {
        this.liveWeights.set(targetPort, weight);
        return { success: true };
    }
    ensureListening(comPort, baudRate = 9600) {
        let scale = this.ports.get(comPort);
        if (!scale) {
            const actualPath = comPort.replace('VIRTUAL_COM', 'COM');
            const port = new serialport_1.SerialPort({ path: actualPath, baudRate: baudRate, autoOpen: false });
            scale = { port, buffer: '' };
            this.ports.set(comPort, scale);
            port.on('data', (data) => {
                if (scale) {
                    scale.buffer += data.toString();
                    const matches = scale.buffer.match(/-?\d+(\.\d+)?/g);
                    if (matches && matches.length > 0) {
                        const weight = parseFloat(matches[matches.length - 1]);
                        if (!isNaN(weight)) {
                            this.liveWeights.set(comPort, weight);
                        }
                    }
                    if (scale.buffer.length > 256)
                        scale.buffer = scale.buffer.slice(-128);
                }
            });
        }
        if (!scale.port.isOpen && !scale.port.opening) {
            try {
                scale.port.open((err) => {
                    if (err) {
                        this.logger.error(`Error opening COM port ${comPort}: ${err.message}`);
                    }
                    else {
                        this.logger.log(`Listening on ${comPort} at ${baudRate} baud`);
                    }
                });
            }
            catch (e) {
                this.logger.error(`Exception opening COM port ${comPort}: ${e.message}`);
            }
        }
        return scale;
    }
    async getLiveWeight(port) {
        this.ensureListening(port);
        return this.liveWeights.get(port) || 0;
    }
    async readWeight(comPort, baudRate) {
        return new Promise((resolve, reject) => {
            const scale = this.ensureListening(comPort, baudRate);
            const { port } = scale;
            const onData = (data) => {
                clearTimeout(timeoutId);
                const matches = data.toString().match(/-?\d+(\.\d+)?/g);
                if (matches && matches.length > 0) {
                    const weight = parseFloat(matches[matches.length - 1]);
                    if (!isNaN(weight)) {
                        resolve(weight);
                    }
                    else {
                        this.logger.warn(`Invalid scale data received on ${comPort}: ${data}`);
                        reject(new Error(`Received invalid non-numeric data from scale: ${data}`));
                    }
                }
            };
            const timeoutId = setTimeout(() => {
                port.removeListener('data', onData);
                const lastWeight = this.liveWeights.get(comPort);
                if (lastWeight !== undefined) {
                    resolve(lastWeight);
                }
                else {
                    this.logger.error(`Timeout reading from ${comPort}.`);
                    reject(new Error(`Timeout: No data from scale on ${comPort} after 5 seconds.`));
                }
            }, 5000);
            port.once('data', onData);
        });
    }
    async closePort(comPort) {
        const scale = this.ports.get(comPort);
        if (scale && scale.port.isOpen) {
            scale.port.close();
            this.ports.delete(comPort);
        }
    }
};
exports.ScaleAdapter = ScaleAdapter;
exports.ScaleAdapter = ScaleAdapter = ScaleAdapter_1 = __decorate([
    (0, common_1.Injectable)()
], ScaleAdapter);
//# sourceMappingURL=scale.adapter.js.map