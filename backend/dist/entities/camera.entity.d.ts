import { Station } from './station.entity';
export declare class Camera {
    camera_id: number;
    camera_name: string;
    rtsp_url: string;
    status: string;
    station: Station;
}
