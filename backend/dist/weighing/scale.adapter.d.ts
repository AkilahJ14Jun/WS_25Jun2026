export declare class ScaleAdapter {
    private readonly logger;
    private ports;
    private liveWeights;
    getAvailablePorts(): Promise<{
        path: string;
        type: string;
    }[]>;
    simulateWeight(sourcePort: string, targetPort: string, weight: number): Promise<{
        success: boolean;
    }>;
    private ensureListening;
    getLiveWeight(port: string): Promise<number>;
    readWeight(comPort: string, baudRate: number): Promise<number>;
    closePort(comPort: string): Promise<void>;
}
