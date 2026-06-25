import { Injectable, Logger } from '@nestjs/common';
import { SerialPort } from 'serialport';

@Injectable()
export class ScaleAdapter {
    private readonly logger = new Logger(ScaleAdapter.name);
    private ports: Map<string, { port: any; buffer?: string }> = new Map();
    private liveWeights: Map<string, number> = new Map();

    async getAvailablePorts() {
        try {
            const physical = await SerialPort.list();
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
        } catch (e) {
            return [
                { path: 'VIRTUAL_COM1', type: 'virtual' },
                { path: 'VIRTUAL_COM2', type: 'virtual' },
                { path: 'VIRTUAL_COM3', type: 'virtual' }
            ];
        }
    }

    async simulateWeight(sourcePort: string, targetPort: string, weight: number) {
        // Cache for Dashboard live view so the UI always reflects the slider value immediately
        this.liveWeights.set(targetPort, weight); 
        return { success: true };
    }

    private ensureListening(comPort: string, baudRate: number = 9600) {
        let scale = this.ports.get(comPort);

        if (!scale) {
            const actualPath = comPort.replace('VIRTUAL_COM', 'COM');
            const port = new SerialPort({ path: actualPath, baudRate: baudRate, autoOpen: false });
            
            scale = { port, buffer: '' };
            this.ports.set(comPort, scale);

            port.on('data', (data: Buffer | string) => {
                if (scale) {
                    scale.buffer! += data.toString();
                    const matches = scale.buffer!.match(/-?\d+(\.\d+)?/g);
                    if (matches && matches.length > 0) {
                        const weight = parseFloat(matches[matches.length - 1]);
                        if (!isNaN(weight)) {
                            this.liveWeights.set(comPort, weight);
                        }
                    }
                    if (scale.buffer!.length > 256) scale.buffer = scale.buffer!.slice(-128);
                }
            });
        }

        if (!scale.port.isOpen && !scale.port.opening) {
            try {
                scale.port.open((err: any) => {
                    if (err) {
                        this.logger.error(`Error opening COM port ${comPort}: ${err.message}`);
                    } else {
                        this.logger.log(`Listening on ${comPort} at ${baudRate} baud`);
                    }
                });
            } catch (e: any) {
                this.logger.error(`Exception opening COM port ${comPort}: ${e.message}`);
            }
        }
        
        return scale;
    }

    async getLiveWeight(port: string) {
        this.ensureListening(port);
        return this.liveWeights.get(port) || 0;
    }

    async readWeight(comPort: string, baudRate: number): Promise<number> {
        return new Promise((resolve, reject) => {
            const scale = this.ensureListening(comPort, baudRate);
            const { port } = scale;

            const onData = (data: Buffer | string) => {
                clearTimeout(timeoutId);
                const matches = data.toString().match(/-?\d+(\.\d+)?/g);
                if (matches && matches.length > 0) {
                    const weight = parseFloat(matches[matches.length - 1]);
                    if (!isNaN(weight)) {
                        resolve(weight);
                    } else {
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
                } else {
                    this.logger.error(`Timeout reading from ${comPort}.`);
                    reject(new Error(`Timeout: No data from scale on ${comPort} after 5 seconds.`));
                }
            }, 5000);

            port.once('data', onData);
        });
    }

    async closePort(comPort: string) {
        const scale = this.ports.get(comPort);
        if (scale && scale.port.isOpen) {
            scale.port.close();
            this.ports.delete(comPort);
        }
    }
}
